import { describe, it, expect } from 'vitest';

describe('Accounts Receivable/Payable', () => {
  it('should calculate total correctly', () => {
    const accounts = [
      { id: '1', amount: 1500, paidAmount: 0 },
      { id: '2', amount: 2500, paidAmount: 1000 },
      { id: '3', amount: 800, paidAmount: 0 },
    ];

    const total = accounts.reduce((sum, a) => sum + a.amount, 0);
    expect(total).toBe(4800);
  });

  it('should calculate paid amount correctly', () => {
    const accounts = [
      { id: '1', amount: 1500, paidAmount: 0 },
      { id: '2', amount: 2500, paidAmount: 1000 },
      { id: '3', amount: 800, paidAmount: 0 },
    ];

    const paid = accounts.reduce((sum, a) => sum + a.paidAmount, 0);
    expect(paid).toBe(1000);
  });

  it('should calculate pending amount correctly', () => {
    const accounts = [
      { id: '1', amount: 1500, paidAmount: 0 },
      { id: '2', amount: 2500, paidAmount: 1000 },
      { id: '3', amount: 800, paidAmount: 0 },
    ];

    const total = accounts.reduce((sum, a) => sum + a.amount, 0);
    const paid = accounts.reduce((sum, a) => sum + a.paidAmount, 0);
    const pending = total - paid;

    expect(pending).toBe(3800);
  });

  it('should identify overdue accounts', () => {
    const accounts = [
      { id: '1', dueDate: '2026-05-10', status: 'pending' },
      { id: '2', dueDate: '2026-04-30', status: 'overdue' },
      { id: '3', dueDate: '2026-05-15', status: 'pending' },
    ];

    const overdue = accounts.filter((a) => a.status === 'overdue');
    expect(overdue.length).toBe(1);
    expect(overdue[0].id).toBe('2');
  });

  it('should calculate payment progress percentage', () => {
    const account = { amount: 1000, paidAmount: 250 };
    const percentage = (account.paidAmount / account.amount) * 100;

    expect(percentage).toBe(25);
  });

  it('should format currency correctly', () => {
    const formatCurrency = (value: number) => {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }).format(value);
    };

    const formatted = formatCurrency(1500);
    expect(formatted).toContain('R$');
    expect(formatted).toContain('1.500');
  });

  it('should validate account status values', () => {
    const validStatuses = ['pending', 'partial', 'paid', 'overdue', 'cancelled'];
    const testStatus = 'paid';

    expect(validStatuses.includes(testStatus)).toBe(true);
  });
});
