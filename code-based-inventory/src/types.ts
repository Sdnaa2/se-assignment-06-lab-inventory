export type CheckStatus = 'APPROVED' | 'UNAVAILABLE' | 'INVALID_INPUT';

export type ReasonCode =
  | 'AVAILABLE'
  | 'LAB_LOCKDOWN'
  | 'ITEM_UNDER_MAINTENANCE'
  | 'EXCEEDS_MAX_PER_REQUEST'
  | 'INSUFFICIENT_STOCK'
  | 'INVALID_ITEM_CODE'
  | 'INVALID_QUANTITY'
  | 'INVALID_DURATION';

export interface EquipmentItem {
  readonly itemCode: string;
  readonly name: string;
  readonly category: string;
  readonly availableStock: number;
  readonly maxPerRequest: number;
  readonly underMaintenance: boolean;
}

export interface RawCheckoutInput {
  readonly itemCode: string;
  readonly quantity: string | number;
  readonly durationDays: string | number;
  readonly labLockdown: boolean;
}

export interface ValidatedCheckoutRequest {
  readonly item: EquipmentItem;
  readonly quantity: number;
  readonly durationDays: number;
  readonly labLockdown: boolean;
}

export interface CheckResult {
  readonly status: CheckStatus;
  readonly reasonCode: ReasonCode;
  readonly message: string;
  readonly itemCode: string | null;
  readonly itemName: string | null;
  readonly projectedRemaining: number | null;
}
