// Appsmith JSObject: InventoryEngine
// Paste into a JSObject named "InventoryEngine" in Appsmith Cloud (Free Plan).
// Expected widgets on Page1:
//   - InputItemCode   (Input widget, default "EQ-101")
//   - InputQuantity   (Input widget, default "2")
//   - InputDuration   (Input widget, default "7")
//   - SwitchLockdown  (Switch widget, default false)
//   - TableCatalog    (Table widget bound to {{InventoryEngine.catalog}})
//   - ButtonCheck     (Button widget, onClick -> {{InventoryEngine.runCheck()}})
//   - TextStatus      (Text widget bound to {{appsmith.store.checkResult ? appsmith.store.checkResult.status + " (" + appsmith.store.checkResult.reasonCode + ")" : "READY"}})
//   - TextMessage     (Text widget bound to {{appsmith.store.checkResult?.message || "Enter item code, quantity, and duration, then click Check Availability."}})

export default {
  labName: "MakerLab-B204",
  maxDurationDays: 14,
  maxQuantityHardCap: 1000,

  catalog: Object.freeze([
    Object.freeze({
      itemCode: "EQ-101",
      name: "Oscilloscope (Rigol DS1054Z)",
      category: "Measurement",
      availableStock: 4,
      maxPerRequest: 2,
      underMaintenance: false
    }),
    Object.freeze({
      itemCode: "EQ-102",
      name: "Arduino Uno Starter Kit",
      category: "Embedded",
      availableStock: 8,
      maxPerRequest: 5,
      underMaintenance: false
    }),
    Object.freeze({
      itemCode: "EQ-103",
      name: "Thermal Imaging Camera",
      category: "Diagnostics",
      availableStock: 1,
      maxPerRequest: 1,
      underMaintenance: true
    }),
    Object.freeze({
      itemCode: "EQ-104",
      name: "Soldering Station (Hakko FX-888D)",
      category: "Assembly",
      availableStock: 0,
      maxPerRequest: 2,
      underMaintenance: false
    })
  ]),

  parseStrictPositiveInt(raw) {
    const trimmed = String(raw ?? "").trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const n = Number(trimmed);
    if (!Number.isSafeInteger(n) || n < 1) return null;
    return n;
  },

  evaluate(itemCodeRaw, quantityRaw, durationRaw, labLockdownRaw) {
    const normalizedCode = String(itemCodeRaw ?? "").trim().toUpperCase();
    if (!/^EQ-\d{3}$/.test(normalizedCode)) {
      return {
        status: "INVALID_INPUT",
        reasonCode: "INVALID_ITEM_CODE",
        message: "Invalid equipment code. Enter a valid catalog code in EQ-NNN format (e.g., EQ-101).",
        itemCode: null,
        itemName: null,
        projectedRemaining: null
      };
    }

    const item = this.catalog.find((entry) => entry.itemCode === normalizedCode);
    if (!item) {
      return {
        status: "INVALID_INPUT",
        reasonCode: "INVALID_ITEM_CODE",
        message: "Unknown equipment code. Select an existing item from the MakerLab-B204 catalog.",
        itemCode: null,
        itemName: null,
        projectedRemaining: null
      };
    }

    const quantity = this.parseStrictPositiveInt(quantityRaw);
    if (quantity === null || quantity > this.maxQuantityHardCap) {
      return {
        status: "INVALID_INPUT",
        reasonCode: "INVALID_QUANTITY",
        message: "Invalid quantity. Enter a whole positive integer between 1 and 1000.",
        itemCode: item.itemCode,
        itemName: item.name,
        projectedRemaining: null
      };
    }

    const durationDays = this.parseStrictPositiveInt(durationRaw);
    if (durationDays === null || durationDays > this.maxDurationDays) {
      return {
        status: "INVALID_INPUT",
        reasonCode: "INVALID_DURATION",
        message: "Invalid loan duration. Enter a whole number of days between 1 and 14.",
        itemCode: item.itemCode,
        itemName: item.name,
        projectedRemaining: null
      };
    }

    if (Boolean(labLockdownRaw)) {
      return {
        status: "UNAVAILABLE",
        reasonCode: "LAB_LOCKDOWN",
        message: `${this.labName} is currently under lab-wide lockdown. All equipment checkouts are paused.`,
        itemCode: item.itemCode,
        itemName: item.name,
        projectedRemaining: null
      };
    }

    if (item.underMaintenance) {
      return {
        status: "UNAVAILABLE",
        reasonCode: "ITEM_UNDER_MAINTENANCE",
        message: `${item.itemCode} (${item.name}) is currently under calibration/maintenance and cannot be checked out.`,
        itemCode: item.itemCode,
        itemName: item.name,
        projectedRemaining: null
      };
    }

    if (quantity > item.maxPerRequest) {
      return {
        status: "UNAVAILABLE",
        reasonCode: "EXCEEDS_MAX_PER_REQUEST",
        message: `Requested quantity (${quantity}) exceeds the maximum per-request policy limit (${item.maxPerRequest}) for ${item.itemCode}.`,
        itemCode: item.itemCode,
        itemName: item.name,
        projectedRemaining: null
      };
    }

    if (item.availableStock === 0 || quantity > item.availableStock) {
      return {
        status: "UNAVAILABLE",
        reasonCode: "INSUFFICIENT_STOCK",
        message: `Insufficient stock for ${item.itemCode} (${item.name}). Available: ${item.availableStock}, requested: ${quantity}.`,
        itemCode: item.itemCode,
        itemName: item.name,
        projectedRemaining: null
      };
    }

    const projectedRemaining = item.availableStock - quantity;
    return {
      status: "APPROVED",
      reasonCode: "AVAILABLE",
      message: `Approved: ${quantity} unit(s) of ${item.itemCode} (${item.name}) for ${durationDays} day(s). Projected remaining stock: ${projectedRemaining}.`,
      itemCode: item.itemCode,
      itemName: item.name,
      projectedRemaining
    };
  },

  async runCheck() {
    const result = this.evaluate(
      InputItemCode.text,
      InputQuantity.text,
      InputDuration.text,
      SwitchLockdown.isSwitchedOn
    );
    await storeValue("checkResult", result);
    return result;
  }
};
