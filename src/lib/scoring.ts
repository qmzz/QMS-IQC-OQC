// Weighted supplier scoring algorithm
// Factors: pass rate (60%), volume weight (20%), severity penalty (20%)

interface ScoringFactors {
  totalOrders: number;
  passedOrders: number;
  totalQuantity: number;
  criticalDefects: number;
  majorDefects: number;
  minorDefects: number;
  daysSinceLastOrder: number;
}

export function calculateSupplierScore(factors: ScoringFactors): number {
  const { totalOrders, passedOrders, totalQuantity, criticalDefects, majorDefects, minorDefects, daysSinceLastOrder } = factors;
  
  if (totalOrders === 0) return 0;
  
  // Base pass rate (60% weight)
  const passRate = (passedOrders / totalOrders) * 100;
  const passScore = passRate * 0.6;
  
  // Volume bonus (20% weight) - more orders and quantity mean more reliable data.
  const volumeMultiplier = Math.min(1, totalOrders / 20); // Max out at 20 orders
  const quantityMultiplier = Math.min(1, totalQuantity / 1000);
  const volumeScore = (volumeMultiplier * 0.8 + quantityMultiplier * 0.2) * 20;
  
  // Severity penalty (20% weight)
  const severityPenalty = (criticalDefects * 5 + majorDefects * 2 + minorDefects * 0.5);
  const maxPenalty = 20;
  const severityScore = Math.max(0, maxPenalty - (severityPenalty / totalOrders) * 10);
  
  // Recency bonus - recent orders count more
  const recencyFactor = daysSinceLastOrder <= 30 ? 1 : 
                         daysSinceLastOrder <= 90 ? 0.95 : 
                         daysSinceLastOrder <= 180 ? 0.9 : 0.85;
  
  const rawScore = passScore + volumeScore + severityScore;
  const finalScore = rawScore * recencyFactor;
  
  return Math.round(Math.min(10, Math.max(0, finalScore / 10)) * 10) / 10;
}
