

export interface MarketStats {
  id: string;
  question: string;
  volume24hr: number;
  volume1wk: number;
  volume1mo: number;
  oneDayPriceChange: number;
  oneWeekPriceChange: number;
  spread: number;
}

export class DivergenceEngine {
  /**
   * Identifies markets where volume is surging but price hasn't moved yet.
   * A classic sign of smart money accumulation before a crowd reaction.
   */
  public analyzeDivergence(market: MarketStats) {
    // 0. Liquidity Filter
    // If the 24h volume is less than $5,000, ignore it. 
    // A $50 trade on an illiquid market will trigger a massive multiplier, but it's not "smart money".
    if (market.volume24hr < 5000) {
      return { volumeMultiplier: 0, volumeAnomalyScore: 0, priceReactionScore: 0, divergenceScore: 0, signal: 'NONE' };
    }

    // 1. Volume Anomaly Score
    // Compare 24h volume to the daily average of the past week and month
    const dailyAvgWeek = market.volume1wk / 7;
    const dailyAvgMonth = market.volume1mo / 30;
    
    // Protect against division by zero for new markets
    const baselineVolume = Math.max(dailyAvgWeek, dailyAvgMonth, 1);
    const volumeMultiplier = market.volume24hr / baselineVolume;
    
    // Normalize volume score (0 to 100)
    // A 5x volume spike is considered 100% anomaly
    const volumeAnomalyScore = Math.min(100, Math.max(0, (volumeMultiplier - 1) * 25));

    // 2. Price Reaction Score
    // How much has the price moved recently? (Absolute value)
    // Polymarket price changes are usually in decimals (e.g., 0.05 for a 5% move)
    const absPriceChange24h = Math.abs(market.oneDayPriceChange);
    
    // Normalize price reaction (0 to 100)
    // A 10% move (0.10) is considered a 100% price reaction
    const priceReactionScore = Math.min(100, (absPriceChange24h / 0.10) * 100);

    // 3. Divergence Calculation
    // High volume anomaly + Low price reaction = High Divergence
    let divergenceScore = 0;
    if (volumeAnomalyScore > 50 && priceReactionScore < 30) {
      divergenceScore = volumeAnomalyScore - priceReactionScore;
    }

    return {
      volumeMultiplier: parseFloat(volumeMultiplier.toFixed(2)),
      volumeAnomalyScore: parseFloat(volumeAnomalyScore.toFixed(2)),
      priceReactionScore: parseFloat(priceReactionScore.toFixed(2)),
      divergenceScore: parseFloat(divergenceScore.toFixed(2)),
      signal: divergenceScore > 40 ? 'STRONG_DIVERGENCE' : (divergenceScore > 20 ? 'WEAK_DIVERGENCE' : 'NONE')
    };
  }
}


