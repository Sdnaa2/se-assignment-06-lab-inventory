import { describe, expect, it } from 'vitest';
import { LAB_CATALOG } from '../src/catalog';
import { checkEquipmentAvailability } from '../src/inventory';
import { renderCatalogTable, renderCheckResult } from '../src/ui';
import { mountApp } from '../src/main';
import type { RawCheckoutInput } from '../src/types';

function createFixtureDocument(): Document {
  document.body.innerHTML = `
    <form id="checkout-form">
      <input id="item-code" type="text" value="EQ-101" />
      <input id="quantity" type="text" value="2" />
      <input id="duration-days" type="text" value="7" />
      <input id="lab-lockdown" type="checkbox" />
      <button type="submit" id="check-btn">Check</button>
      <button type="button" id="reset-btn">Reset</button>
    </form>
    <table><tbody id="catalog-tbody"></tbody></table>
    <div id="result-container" class="result-card result-idle">Idle</div>
  `;
  return document;
}

describe('Agentic Code Review Verification & Security Regression Suite', () => {
  it('F-01 / T9: rejects XSS payloads with zero reflection in message and zero injected DOM elements', () => {
    const payloads = [
      '<script>alert(1)</script>',
      '<img src=x onerror="window.__xss=true">',
      '<svg onload="alert(1)">',
      'javascript:alert(1)',
    ];

    for (const payload of payloads) {
      const res = checkEquipmentAvailability({
        itemCode: payload,
        quantity: 1,
        durationDays: 3,
        labLockdown: false,
      });
      expect(res.status).toBe('INVALID_INPUT');
      expect(res.reasonCode).toBe('INVALID_ITEM_CODE');
      expect(res.message).not.toContain('<script');
      expect(res.message).not.toContain('<img');
      expect(res.message).not.toContain('<svg');
      expect(res.message).not.toContain('onerror');

      const container = document.createElement('div');
      renderCheckResult(container, res);
      expect(container.querySelector('script, img, svg')).toBeNull();
    }
  });

  it('F-02: enforces quantity <= 1000 upper bound as INVALID_QUANTITY before policy/lockdown checks', () => {
    const res1 = checkEquipmentAvailability({
      itemCode: 'EQ-101',
      quantity: 1001,
      durationDays: 3,
      labLockdown: false,
    });
    expect(res1.status).toBe('INVALID_INPUT');
    expect(res1.reasonCode).toBe('INVALID_QUANTITY');

    const res2 = checkEquipmentAvailability({
      itemCode: 'EQ-101',
      quantity: 99999,
      durationDays: 3,
      labLockdown: true,
    });
    expect(res2.status).toBe('INVALID_INPUT');
    expect(res2.reasonCode).toBe('INVALID_QUANTITY');
  });

  it('F-03: enforces strict base-10 integer format (/^\\d+$/) rejecting hex, scientific, signed, and float strings', () => {
    const badQuantities = ['0x2', '0b10', '1e1', '+2', '2.0', '1.5', '-1', '1e309', ''];
    for (const q of badQuantities) {
      const res = checkEquipmentAvailability({
        itemCode: 'EQ-101',
        quantity: q,
        durationDays: '3',
        labLockdown: false,
      });
      expect(res.status).toBe('INVALID_INPUT');
      expect(res.reasonCode).toBe('INVALID_QUANTITY');
    }

    const badDurations = ['0x5', '1e1', '+3', '7.0', '3.5', '0', '-2', ''];
    for (const d of badDurations) {
      const res = checkEquipmentAvailability({
        itemCode: 'EQ-101',
        quantity: '1',
        durationDays: d,
        labLockdown: false,
      });
      expect(res.status).toBe('INVALID_INPUT');
      expect(res.reasonCode).toBe('INVALID_DURATION');
    }
  });

  it('F-04: handles malformed runtime types safely without throwing TypeError or truthy string lockdown', () => {
    const nullRes = checkEquipmentAvailability(null as unknown as RawCheckoutInput);
    expect(nullRes.status).toBe('INVALID_INPUT');
    expect(nullRes.reasonCode).toBe('INVALID_ITEM_CODE');

    const strBoolRes = checkEquipmentAvailability({
      itemCode: 'EQ-101',
      quantity: 1,
      durationDays: 2,
      labLockdown: 'false' as unknown as boolean,
    });
    expect(strBoolRes.status).toBe('APPROVED');
    expect(strBoolRes.reasonCode).toBe('AVAILABLE');
  });

  it('F-05: LAB_CATALOG and every catalog item are deep-frozen at runtime (AC5)', () => {
    expect(Object.isFrozen(LAB_CATALOG)).toBe(true);
    for (const item of LAB_CATALOG) {
      expect(Object.isFrozen(item)).toBe(true);
    }
  });

  it('F-07 & F-08 (AC6 / T9 end-to-end DOM): XSS rejection, error-to-valid recovery, click-to-fill, and reset work safely in DOM', () => {
    const doc = createFixtureDocument();
    mountApp(doc);

    const form = doc.querySelector<HTMLFormElement>('#checkout-form')!;
    const itemInput = doc.querySelector<HTMLInputElement>('#item-code')!;
    const qtyInput = doc.querySelector<HTMLInputElement>('#quantity')!;
    const durInput = doc.querySelector<HTMLInputElement>('#duration-days')!;
    const resultEl = doc.querySelector<HTMLElement>('#result-container')!;
    const resetBtn = doc.querySelector<HTMLButtonElement>('#reset-btn')!;

    // 1. Submit adversarial XSS payload
    itemInput.value = '<img src=x onerror=alert(1)>';
    qtyInput.value = '1';
    durInput.value = '3';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(resultEl.querySelector('img')).toBeNull();
    expect(resultEl.querySelector('[data-testid="status-badge"]')?.textContent).toBe('INVALID_INPUT');
    expect(resultEl.querySelector('[data-testid="reason-code"]')?.textContent).toBe('INVALID_ITEM_CODE');

    // 2. Click catalog button for EQ-101 and recover cleanly with repeated T1 submissions (AC6 + T9)
    const eq101Btn = doc.querySelector<HTMLButtonElement>('tr[data-code="EQ-101"] button')!;
    eq101Btn.click();
    expect(itemInput.value).toBe('EQ-101');
    qtyInput.value = '2';
    durInput.value = '7';

    for (let i = 0; i < 2; i++) {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      expect(resultEl.classList.contains('result-approved')).toBe(true);
      expect(resultEl.querySelector('[data-testid="status-badge"]')?.textContent).toBe('APPROVED');
      expect(resultEl.querySelector('[data-testid="reason-code"]')?.textContent).toBe('AVAILABLE');
      expect(resultEl.textContent).toContain('Projected Remaining Stock: 2');
    }

    // 3. Verify catalog remains strictly unchanged
    expect(LAB_CATALOG.map((item) => item.availableStock)).toEqual([4, 8, 1, 0]);

    // 4. Verify renderCatalogTable uses safe textContent even on untrusted catalog strings
    const probeTbody = doc.createElement('tbody');
    renderCatalogTable(
      probeTbody,
      [
        {
          itemCode: 'EQ-999',
          name: '<img src=x onerror=alert(1)>',
          category: '<script>alert(1)</script>',
          availableStock: 1,
          maxPerRequest: 1,
          underMaintenance: false,
        },
      ],
      () => {}
    );
    expect(probeTbody.querySelector('img, script')).toBeNull();

    // 5. Verify Reset restores defaults cleanly
    resetBtn.click();
    expect(itemInput.value).toBe('EQ-101');
    expect(resultEl.classList.contains('result-idle')).toBe(true);
  });

  it('DAST adversarial payload matrix (SQLi, prototype pollution, numeric overflow, oversized input)', () => {
    const adversarialCodes = [
      "' OR '1'='1",
      '__proto__',
      'constructor',
      'A'.repeat(10_000),
      'EQ-999',
      '   ',
    ];
    for (const code of adversarialCodes) {
      const res = checkEquipmentAvailability({
        itemCode: code,
        quantity: '1',
        durationDays: '3',
        labLockdown: false,
      });
      expect(res.status).toBe('INVALID_INPUT');
      expect(res.reasonCode).toBe('INVALID_ITEM_CODE');
    }

    const adversarialQtys = ['60; DROP TABLE inventory;--', '1e309', 'NaN', 'Infinity', '9999999999'];
    for (const qty of adversarialQtys) {
      const res = checkEquipmentAvailability({
        itemCode: 'EQ-101',
        quantity: qty,
        durationDays: '3',
        labLockdown: false,
      });
      expect(res.status).toBe('INVALID_INPUT');
      expect(res.reasonCode).toBe('INVALID_QUANTITY');
    }
  });
});
