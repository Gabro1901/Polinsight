
import { CalibrationEngine } from './calibration.js';
import { DivergenceEngine } from './divergence.js';
import type { MarketStats } from './divergence.js';
import { StaleMarketEngine } from './stale.js';
import { MomentumEngine } from './momentum.js';

export class EdgeScoreAggregator {
  private calibrationEngine = new CalibrationEngine();
  private divergenceEngine = new DivergenceEngine();

  private staleEngine = new StaleMarketEngine();
  private momentumEngine = new MomentumEngine();

  /**
   * Calculates a composite Edge Score from -100 (Strong SELL / No) to +100 (Strong BUY / Yes).
   * Positive means the market is UNDERPRICING "Yes" (True prob > Market prob)
   * Negative means the market is OVERPRICING "Yes" (True prob < Market prob)
   */
  public calculateEdge(marketPrice: number, marketStats: MarketStats, eventConsistency?: { signal: string, score: number }) {
    const calResult = this.calibrationEngine.calculateEdge(marketPrice);
    const divResult = this.divergenceEngine.analyzeDivergence(marketStats);
    
    // Convert MarketStats to what stale/momentum engines need
    const staleResult = this.staleEngine.analyzeStaleness({
      endDate: (marketStats as any).endDate,
      volume24hr: marketStats.volume24hr,
      oneDayPriceChange: marketStats.oneDayPriceChange
    });

    const momentumResult = this.momentumEngine.analyzeMomentum({
      oneDayPriceChange: marketStats.oneDayPriceChange,
      oneWeekPriceChange: marketStats.oneWeekPriceChange
    });

    // Base edge from calibration (difference in probability * 100)
    // Example: true 0.035, market 0.05 => edgePercentage = -1.5 (overpriced by 1.5%)
    // We scale this down so that Calibration alone rarely triggers a STRONG BUY (>50).
    // A 5% raw edge will now provide a base score of 20 (LEAN). It requires confirmation
    // from Divergence or Momentum to scale into a STRONG BUY.
    let baseScore = calResult.edgePercentage * 4; 

    // Divergence amplifies the signal
    // A high divergence score (0-100) indicates smart money is acting, but doesn't tell us WHICH WAY.
    // However, if we assume divergence predicts a reversion or continuation based on edge, we multiply.
    // Realistically, we need directional volume, but Polymarket Gamma doesn't easily expose buy/sell volume split.
    // For now, if there is an edge AND a divergence, we heavily amplify the edge.
    
    // Divergence multiplier: 1.0 (no divergence) up to 3.0 (strong divergence)
    const divergenceMultiplier = 1 + (divResult.divergenceScore / 50);

    let finalScore = baseScore * divergenceMultiplier;

    // Apply Stale Penalty
    if (staleResult.signal === 'STALE_OPPORTUNITY') {
      // If a market is stale, it might be dead money. 
      // But if there's an edge, it might be a free option.
      // We lightly boost the score for stale markets with positive edge.
      if (finalScore > 0) finalScore *= 1.2;
    }

    // Apply Momentum (Adapted from Stress Test showing high mean reversion on >20% jumps)
    if (momentumResult.signal === 'OVEREXTENDED_SELL') {
      // Price jumped >20% up. High probability of reverting down.
      finalScore -= 30;
    } else if (momentumResult.signal === 'OVEREXTENDED_BUY') {
      // Price jumped >20% down. High probability of reverting up.
      finalScore += 30;
    } else if (momentumResult.signal === 'STRONG_MOMENTUM_UP' && finalScore > 0) {
      // Trend continuation
      finalScore *= 1.5;
    } else if (momentumResult.signal === 'STRONG_MOMENTUM_DOWN' && finalScore < 0) {
      finalScore *= 1.5;
    }

    // Apply Consistency
    if (eventConsistency && eventConsistency.signal !== 'NONE') {
      // If the event is inconsistent, it's an arbitrage risk/reward.
      // We just flag it in details for now.
    }

    // Cap the score to -100 to +100
    finalScore = Math.max(-100, Math.min(100, finalScore));

    return {
      finalScore: parseFloat(finalScore.toFixed(2)),
      calibrationEdge: parseFloat(calResult.edgePercentage.toFixed(2)),
      divergenceSignal: divResult.signal,
      staleSignal: staleResult.signal,
      momentumSignal: momentumResult.signal,
      recommendation: finalScore > 50 ? 'STRONG BUY YES' : (finalScore < -50 ? 'STRONG BUY NO' : (finalScore > 20 ? 'LEAN YES' : (finalScore < -20 ? 'LEAN NO' : 'NEUTRAL'))),
      details: {
        calibration: calResult,
        divergence: divResult,
        stale: staleResult,
        momentum: momentumResult,
        consistency: eventConsistency
      }
    };
  }
}


