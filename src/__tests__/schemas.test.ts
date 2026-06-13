import { materialSchema, supplierSchema } from '@/lib/schemas';

describe('Validation Schemas', () => {
  test('materialSchema validates correct data', () => {
    const result = materialSchema.safeParse({
      code: 'MAT001',
      name: 'Test Material',
      spec: 'Spec',
      unit: 'pcs',
    });
    expect(result.success).toBe(true);
  });

  test('materialSchema rejects empty code', () => {
    const result = materialSchema.safeParse({
      code: '',
      name: 'Test',
    });
    expect(result.success).toBe(false);
  });

  test('supplierSchema validates correct data', () => {
    const result = supplierSchema.safeParse({
      code: 'SUP001',
      name: 'Test Supplier',
      email: 'test@example.com',
    });
    expect(result.success).toBe(true);
  });

  test('supplierSchema rejects invalid email', () => {
    const result = supplierSchema.safeParse({
      code: 'SUP001',
      name: 'Test',
      email: 'invalid-email',
    });
    expect(result.success).toBe(false);
  });
});
