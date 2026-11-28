import { describe, expect, it } from 'vitest';
import { LAB_CATALOG } from '../src/catalog';
import { checkEquipmentAvailability } from '../src/inventory';

describe('MakerLab-B204 Inventory Checker — Common Test Suite (T1–T9) & Precedence', () => {
  it('T1: approves active item at maxPerRequest boundary with projected remaining stock', () => {
    const res = checkEquipmentAvailability({
      itemCode: 'EQ-101',
      quantity: 2,
      durationDays: 7,
      labLockdown: false,
    });
    expect(res.status).toBe('APPROVED');
    expect(res.reasonCode).toBe('AVAILABLE');
    expect(res.projectedRemaining).toBe(2);
  });

  it('T2: approves active item at minimum quantity (1) and maximum duration (14)', () => {
    const res = checkEquipmentAvailability({
      itemCode: 'EQ-102',
      quantity: 1,
      durationDays: 14,
      labLockdown: false,
    });
    expect(res.status).toBe('APPROVED');
    expect(res.reasonCode).toBe('AVAILABLE');
    expect(res.projectedRemaining).toBe(7);
  });

  it('T3: blocks request exceeding item maxPerRequest cap', () => {
    const res = checkEquipmentAvailability({
      itemCode: 'EQ-101',
      quantity: 3,
      durationDays: 3,
      labLockdown: false,
    });
    expect(res.status).toBe('UNAVAILABLE');
    expect(res.reasonCode).toBe('EXCEEDS_MAX_PER_REQUEST');
    expect(res.projectedRemaining).toBeNull();
  });

  it('T4: blocks zero-stock item (EQ-104)', () => {
    const res = checkEquipmentAvailability({
      itemCode: 'EQ-104',
      quantity: 1,
      durationDays: 2,
      labLockdown: false,
    });
    expect(res.status).toBe('UNAVAILABLE');
    expect(res.reasonCode).toBe('INSUFFICIENT_STOCK');
  });

  it('T5: blocks item under calibration/maintenance (EQ-103)', () => {
    const res = checkEquipmentAvailability({
      itemCode: 'EQ-103',
      quantity: 1,
      durationDays: 1,
      labLockdown: false,
    });
    expect(res.status).toBe('UNAVAILABLE');
    expect(res.reasonCode).toBe('ITEM_UNDER_MAINTENANCE');
  });

  it('T6: blocks active item when lab-wide lockdown is enabled', () => {
    const res = checkEquipmentAvailability({
      itemCode: 'EQ-101',
      quantity: 1,
      durationDays: 3,
      labLockdown: true,
    });
    expect(res.status).toBe('UNAVAILABLE');
    expect(res.reasonCode).toBe('LAB_LOCKDOWN');
  });

  it('T7: rejects zero quantity with INVALID_QUANTITY', () => {
    const res = checkEquipmentAvailability({
      itemCode: 'EQ-102',
      quantity: 0,
      durationDays: 5,
      labLockdown: false,
    });
    expect(res.status).toBe('INVALID_INPUT');
    expect(res.reasonCode).toBe('INVALID_QUANTITY');
  });

  it('T8: rejects duration > 14 days with INVALID_DURATION', () => {
    const res = checkEquipmentAvailability({
      itemCode: 'EQ-102',
      quantity: 2,
      durationDays: 15,
      labLockdown: false,
    });
    expect(res.status).toBe('INVALID_INPUT');
    expect(res.reasonCode).toBe('INVALID_DURATION');
  });

  it('T9: rejects script payload safely, recovers on repeated valid T1 checks, and keeps catalog frozen', () => {
    const snapshotBefore = JSON.stringify(LAB_CATALOG);

    const xssRes = checkEquipmentAvailability({
      itemCode: '<script>alert(1)</script>',
      quantity: 1,
      durationDays: 3,
      labLockdown: false,
    });
    expect(xssRes.status).toBe('INVALID_INPUT');
    expect(xssRes.reasonCode).toBe('INVALID_ITEM_CODE');
    expect(xssRes.message).not.toContain('<script');

    for (let i = 0; i < 2; i++) {
      const okRes = checkEquipmentAvailability({
        itemCode: 'EQ-101',
        quantity: 2,
        durationDays: 7,
        labLockdown: false,
      });
      expect(okRes.status).toBe('APPROVED');
      expect(okRes.reasonCode).toBe('AVAILABLE');
      expect(okRes.projectedRemaining).toBe(2);
    }

    expect(JSON.stringify(LAB_CATALOG)).toBe(snapshotBefore);
  });

  it('Precedence & normalization: trims lowercase codes and respects exact rule priority order', () => {
    const trimmed = checkEquipmentAvailability({
      itemCode: '  eq-102  ',
      quantity: '5',
      durationDays: '1',
      labLockdown: false,
    });
    expect(trimmed.status).toBe('APPROVED');
    expect(trimmed.projectedRemaining).toBe(3);

    // LAB_LOCKDOWN beats ITEM_UNDER_MAINTENANCE
    const lockdownFirst = checkEquipmentAvailability({
      itemCode: 'EQ-103',
      quantity: 1,
      durationDays: 1,
      labLockdown: true,
    });
    expect(lockdownFirst.reasonCode).toBe('LAB_LOCKDOWN');

    // EXCEEDS_MAX_PER_REQUEST beats INSUFFICIENT_STOCK on EQ-104 (stock 0, max 2) when qty=3
    const capBeforeStock = checkEquipmentAvailability({
      itemCode: 'EQ-104',
      quantity: 3,
      durationDays: 2,
      labLockdown: false,
    });
    expect(capBeforeStock.reasonCode).toBe('EXCEEDS_MAX_PER_REQUEST');
  });
});
