import { calculateAQL } from '@/lib/aql';

describe('AQL Sampling Plan', () => {
  test('should return correct sample for batch size 500, AQL 1.0, level II', () => {
    const result = calculateAQL(500, 1.0, 'II');
    expect(result).not.toBeNull();
    expect(result!.codeLetter).toBe('H');
    expect(result!.sampleSize).toBe(50);
    expect(result!.acceptNum).toBe(2);
    expect(result!.rejectNum).toBe(3);
  });

  test('should return null for invalid batch size', () => {
    const result = calculateAQL(0, 1.0, 'II');
    expect(result).toBeNull();
  });

  test('should handle AQL key normalization', () => {
    const result = calculateAQL(100, 0.1, 'II');
    expect(result).not.toBeNull();
    expect(result!.acceptNum).toBe(0);
  });
});
