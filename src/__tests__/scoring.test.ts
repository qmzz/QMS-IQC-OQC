import { calculateSupplierScore } from '@/lib/scoring';

describe('Supplier Scoring', () => {
  test('should return 0 for no orders', () => {
    const score = calculateSupplierScore({
      totalOrders: 0,
      passedOrders: 0,
      totalQuantity: 0,
      criticalDefects: 0,
      majorDefects: 0,
      minorDefects: 0,
      daysSinceLastOrder: 0,
    });
    expect(score).toBe(0);
  });

  test('should return high score for perfect supplier', () => {
    const score = calculateSupplierScore({
      totalOrders: 20,
      passedOrders: 20,
      totalQuantity: 1000,
      criticalDefects: 0,
      majorDefects: 0,
      minorDefects: 0,
      daysSinceLastOrder: 10,
    });
    expect(score).toBeGreaterThan(7);
  });

  test('should penalize critical defects heavily', () => {
    const score = calculateSupplierScore({
      totalOrders: 10,
      passedOrders: 8,
      totalQuantity: 500,
      criticalDefects: 5,
      majorDefects: 0,
      minorDefects: 0,
      daysSinceLastOrder: 30,
    });
    expect(score).toBeLessThan(7);
  });
});
