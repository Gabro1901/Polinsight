export class StaleMarketEngine {
  /**
   * Identifies markets that are close to their end date but haven't seen volume/price updates,
   * leading to potential mispricing due to time decay (Theta).
   */
  public analyzeStaleness(market: { endDate: string, volume24hr: number, oneDayPriceChange: number }) {
    if (!market.endDate) return { signal: 'NONE', score: 0 };
    
    const end = new Date(market.endDate).getTime();
    const now = Date.now();
    
    const hoursLeft = (end - now) / (1000 * 60 * 60);
    
    let score = 0;
    let signal = 'NONE';
    
    // If the market ends in less than 72 hours, has < $500 volume today, and price barely moved (<1%)
    if (hoursLeft > 0 && hoursLeft < 72 && market.volume24hr < 500 && Math.abs(market.oneDayPriceChange) < 0.01) {
      // Score increases the closer it is to expiry (max 100 at 0 hours)
      score = Math.min(100, ((72 - hoursLeft) / 72) * 100);
      signal = 'STALE_OPPORTUNITY';
    }
    
    return {
      hoursLeft: parseFloat(hoursLeft.toFixed(1)),
      score: parseFloat(score.toFixed(2)),
      signal
    };
  }
}
