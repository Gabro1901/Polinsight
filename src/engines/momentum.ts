export class MomentumEngine {
  /**
   * Analyzes recent price changes to find overextended trends (mean reversion) or strong breakouts.
   */
  public analyzeMomentum(market: { oneDayPriceChange: number, oneWeekPriceChange: number }) {
    let score = 0;
    let signal = 'NONE';
    
    // We look at absolute change in probability (0.0 to 1.0)
    // A 0.20 change is a massive 20% swing in probability.
    const dayChange = market.oneDayPriceChange;
    const weekChange = market.oneWeekPriceChange;
    const OVEREXTENDED_THRESHOLD = 0.20;
    
    if (Math.abs(dayChange) > 0.20) {
      // Massive 1-day move. Highly susceptible to mean reversion (profit taking).
      score = Math.min(100, Math.abs(dayChange) * 200);
      if (dayChange >= OVEREXTENDED_THRESHOLD) {
        signal = 'OVEREXTENDED_SELL';
        score -= 20;
      } else if (dayChange <= -OVEREXTENDED_THRESHOLD) {
        signal = 'OVEREXTENDED_BUY';
        score += 20;
      }
    } else if (Math.abs(weekChange) > 0.15 && Math.abs(dayChange) > 0.05 && Math.sign(dayChange) === Math.sign(weekChange)) {
      // Consistent trend over week and day
      score = Math.min(100, Math.abs(weekChange) * 150);
      signal = weekChange > 0 ? 'STRONG_MOMENTUM_UP' : 'STRONG_MOMENTUM_DOWN';
    }
    
    return {
      dayChange: parseFloat(dayChange.toFixed(3)),
      weekChange: parseFloat(weekChange.toFixed(3)),
      score: parseFloat(score.toFixed(2)),
      signal
    };
  }
}
