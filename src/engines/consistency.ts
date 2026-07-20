export class ConsistencyEngine {
  /**
   * Scans an event's markets for logical inconsistencies.
   * In a set of mutually exclusive outcomes, the sum of "Yes" prices should equal ~1.00.
   */
  public analyzeConsistency(eventMarkets: { price: number, question: string }[]) {
    if (eventMarkets.length < 2) return { signal: 'NONE', score: 0 };
    
    // We assume the event markets passed are mutually exclusive if they belong to the same event 
    // and there's more than 1. (This is a heuristic. In reality, some events have independent markets, 
    // but many are "Who will win X?").
    
    let sum = 0;
    eventMarkets.forEach(m => sum += m.price);
    
    // A perfect market has sum = 1.00. 
    // Allowing for 2% spread/fee friction (0.98 to 1.02 is normal).
    let score = 0;
    let signal = 'NONE';
    
    // HEURISTIC: If the sum is massively > 1.00 (e.g. > 1.25), these are almost certainly independent 
    // binary markets grouped under one umbrella event (like individual House races or separate NFL games),
    // and they are NOT mutually exclusive. We should ignore them to prevent false arbitrage alerts.
    if (sum > 1.25) {
      return { sum: parseFloat(sum.toFixed(3)), score: 0, signal: 'NONE' };
    }
    
    if (sum > 1.05) {
      // Overpriced set: you could theoretically lay all outcomes (buy all NOs) for a risk-free profit if fees allow.
      score = (sum - 1.00) * 100;
      signal = 'INCONSISTENT_OVERPRICED';
    } else if (sum < 0.95) {
      // Underpriced set: you could theoretically buy all YES outcomes for a risk-free profit.
      score = (1.00 - sum) * 100;
      signal = 'INCONSISTENT_UNDERPRICED';
    }
    
    return {
      sum: parseFloat(sum.toFixed(3)),
      score: parseFloat(score.toFixed(2)),
      signal
    };
  }
}
