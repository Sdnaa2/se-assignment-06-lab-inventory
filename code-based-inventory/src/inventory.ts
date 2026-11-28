import { LAB_CATALOG, LAB_NAME } from './catalog';
import type { CheckResult, EquipmentItem, RawCheckoutInput, ValidatedCheckoutRequest } from './types';
import { validateCheckoutInput } from './validation';

export function evaluateValidatedRequest(req: ValidatedCheckoutRequest): CheckResult {
  const { item, quantity, durationDays, labLockdown } = req;

  if (labLockdown) {
    return {
      status: 'UNAVAILABLE',
      reasonCode: 'LAB_LOCKDOWN',
      message: `${LAB_NAME} is currently under lab-wide lockdown. All equipment checkouts are paused.`,
      itemCode: item.itemCode,
      itemName: item.name,
      projectedRemaining: null,
    };
  }

  if (item.underMaintenance) {
    return {
      status: 'UNAVAILABLE',
      reasonCode: 'ITEM_UNDER_MAINTENANCE',
      message: `${item.itemCode} (${item.name}) is currently under calibration/maintenance and cannot be checked out.`,
      itemCode: item.itemCode,
      itemName: item.name,
      projectedRemaining: null,
    };
  }

  if (quantity > item.maxPerRequest) {
    return {
      status: 'UNAVAILABLE',
      reasonCode: 'EXCEEDS_MAX_PER_REQUEST',
      message: `Requested quantity (${quantity}) exceeds the maximum per-request policy limit (${item.maxPerRequest}) for ${item.itemCode}.`,
      itemCode: item.itemCode,
      itemName: item.name,
      projectedRemaining: null,
    };
  }

  if (item.availableStock === 0 || quantity > item.availableStock) {
    return {
      status: 'UNAVAILABLE',
      reasonCode: 'INSUFFICIENT_STOCK',
      message: `Insufficient stock for ${item.itemCode} (${item.name}). Available: ${item.availableStock}, requested: ${quantity}.`,
      itemCode: item.itemCode,
      itemName: item.name,
      projectedRemaining: null,
    };
  }

  const projectedRemaining = item.availableStock - quantity;
  return {
    status: 'APPROVED',
    reasonCode: 'AVAILABLE',
    message: `Approved: ${quantity} unit(s) of ${item.itemCode} (${item.name}) for ${durationDays} day(s). Projected remaining stock: ${projectedRemaining}.`,
    itemCode: item.itemCode,
    itemName: item.name,
    projectedRemaining,
  };
}

export function checkEquipmentAvailability(
  raw: RawCheckoutInput,
  catalog: readonly EquipmentItem[] = LAB_CATALOG
): CheckResult {
  const validated = validateCheckoutInput(raw, catalog);
  if (!validated.ok) {
    return validated.error;
  }
  return evaluateValidatedRequest(validated.value);
}
