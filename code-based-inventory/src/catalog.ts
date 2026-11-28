import type { EquipmentItem } from './types';

export const LAB_NAME = 'MakerLab-B204';
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 1000;
export const MIN_DURATION_DAYS = 1;
export const MAX_DURATION_DAYS = 14;

export const DEFAULT_FORM_VALUES = Object.freeze({
  itemCode: 'EQ-101',
  quantity: '2',
  durationDays: '7',
  labLockdown: false,
});

export const LAB_CATALOG: readonly EquipmentItem[] = Object.freeze([
  Object.freeze({
    itemCode: 'EQ-101',
    name: 'Oscilloscope (Rigol DS1054Z)',
    category: 'Measurement',
    availableStock: 4,
    maxPerRequest: 2,
    underMaintenance: false,
  }),
  Object.freeze({
    itemCode: 'EQ-102',
    name: 'Arduino Uno Starter Kit',
    category: 'Embedded',
    availableStock: 8,
    maxPerRequest: 5,
    underMaintenance: false,
  }),
  Object.freeze({
    itemCode: 'EQ-103',
    name: 'Thermal Imaging Camera',
    category: 'Diagnostics',
    availableStock: 1,
    maxPerRequest: 1,
    underMaintenance: true,
  }),
  Object.freeze({
    itemCode: 'EQ-104',
    name: 'Soldering Station (Hakko FX-888D)',
    category: 'Assembly',
    availableStock: 0,
    maxPerRequest: 2,
    underMaintenance: false,
  }),
]);
