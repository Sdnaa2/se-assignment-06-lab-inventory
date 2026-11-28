import {
  LAB_CATALOG,
  MAX_DURATION_DAYS,
  MAX_QUANTITY,
  MIN_DURATION_DAYS,
  MIN_QUANTITY,
} from './catalog';
import type { CheckResult, EquipmentItem, RawCheckoutInput, ValidatedCheckoutRequest } from './types';

export type ValidationOutcome =
  | { ok: true; value: ValidatedCheckoutRequest }
  | { ok: false; error: CheckResult };

export function parseStrictPositiveInt(rawValue: unknown): number | null {
  if (typeof rawValue === 'number') {
    if (!Number.isSafeInteger(rawValue) || rawValue < 1) {
      return null;
    }
    return rawValue;
  }

  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    if (!/^\d+$/.test(trimmed)) {
      return null;
    }
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
      return null;
    }
    return parsed;
  }

  return null;
}

export function validateCheckoutInput(
  raw: RawCheckoutInput,
  catalog: readonly EquipmentItem[] = LAB_CATALOG
): ValidationOutcome {
  if (raw === null || typeof raw !== 'object' || !Array.isArray(catalog)) {
    return {
      ok: false,
      error: {
        status: 'INVALID_INPUT',
        reasonCode: 'INVALID_ITEM_CODE',
        message: 'Invalid request payload. Provide an equipment code, quantity, and loan duration.',
        itemCode: null,
        itemName: null,
        projectedRemaining: null,
      },
    };
  }

  if (typeof raw.itemCode !== 'string') {
    return {
      ok: false,
      error: {
        status: 'INVALID_INPUT',
        reasonCode: 'INVALID_ITEM_CODE',
        message: 'Invalid equipment code. Enter a valid catalog code in EQ-NNN format (e.g., EQ-101).',
        itemCode: null,
        itemName: null,
        projectedRemaining: null,
      },
    };
  }

  const normalizedCode = raw.itemCode.trim().toUpperCase();
  if (!/^EQ-\d{3}$/.test(normalizedCode)) {
    return {
      ok: false,
      error: {
        status: 'INVALID_INPUT',
        reasonCode: 'INVALID_ITEM_CODE',
        message: 'Invalid equipment code. Enter a valid catalog code in EQ-NNN format (e.g., EQ-101).',
        itemCode: null,
        itemName: null,
        projectedRemaining: null,
      },
    };
  }

  const item = catalog.find((entry) => entry.itemCode === normalizedCode);
  if (!item) {
    return {
      ok: false,
      error: {
        status: 'INVALID_INPUT',
        reasonCode: 'INVALID_ITEM_CODE',
        message: 'Unknown equipment code. Select an existing item from the MakerLab-B204 catalog.',
        itemCode: null,
        itemName: null,
        projectedRemaining: null,
      },
    };
  }

  const quantity = parseStrictPositiveInt(raw.quantity);
  if (quantity === null || quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
    return {
      ok: false,
      error: {
        status: 'INVALID_INPUT',
        reasonCode: 'INVALID_QUANTITY',
        message: `Invalid quantity. Enter a whole positive integer between ${MIN_QUANTITY} and ${MAX_QUANTITY}.`,
        itemCode: item.itemCode,
        itemName: item.name,
        projectedRemaining: null,
      },
    };
  }

  const durationDays = parseStrictPositiveInt(raw.durationDays);
  if (durationDays === null || durationDays < MIN_DURATION_DAYS || durationDays > MAX_DURATION_DAYS) {
    return {
      ok: false,
      error: {
        status: 'INVALID_INPUT',
        reasonCode: 'INVALID_DURATION',
        message: `Invalid loan duration. Enter a whole number of days between ${MIN_DURATION_DAYS} and ${MAX_DURATION_DAYS}.`,
        itemCode: item.itemCode,
        itemName: item.name,
        projectedRemaining: null,
      },
    };
  }

  const labLockdown = raw.labLockdown === true;

  return {
    ok: true,
    value: {
      item,
      quantity,
      durationDays,
      labLockdown,
    },
  };
}
