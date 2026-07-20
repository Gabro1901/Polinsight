

export class CalibrationEngine {
  // FLB Theoretical calibration curve
  // Because we cannot get point-in-time historical prices from Gamma API (only terminal 0/1 prices),
  // we use empirical research on FLB to simulate the calibration function.
  // Studies show: <10% contracts are overpriced, >85% are underpriced.

  public applyCalibration(impliedProbability: number): number {
    if (impliedProbability < 0.01) return impliedProbability;
    if (impliedProbability > 0.99) return impliedProbability;
    
    // Empirical FLB adjustment
    // Low prob overpricing: market prices 0.05, but true prob is 0.02
    // High prob underpricing: market prices 0.90, but true prob is 0.94
    let trueProb = impliedProbability;
    
    if (impliedProbability < 0.15) {
      // Overpriced longshots
      trueProb = impliedProbability * 0.7; // 30% reduction in true probability
    } else if (impliedProbability > 0.85) {
      // Underpriced favorites
      trueProb = impliedProbability + ((1 - impliedProbability) * 0.4);
    } else {
      // Mid-range curve fitting
      // simple s-curve adjustment to pull extremes towards center in implied, meaning true prob is further out
      const diff = impliedProbability - 0.5;
      trueProb = 0.5 + (diff * 1.1); // Slightly steeper
    }
    
    return Math.max(0.001, Math.min(0.999, trueProb));
  }
  
  public calculateEdge(impliedProbability: number): { trueProb: number, edgePercentage: number } {
    const trueProb = this.applyCalibration(impliedProbability);
    const edge = trueProb - impliedProbability;
    return { trueProb, edgePercentage: edge * 100 };
  }
}


