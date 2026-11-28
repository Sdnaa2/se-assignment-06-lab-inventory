import './styles.css';
import { DEFAULT_FORM_VALUES, LAB_CATALOG } from './catalog';
import { checkEquipmentAvailability } from './inventory';
import { renderCatalogTable, renderCheckResult, renderIdleResult } from './ui';

export function mountApp(root: Document = document): void {
  const form = root.querySelector<HTMLFormElement>('#checkout-form');
  const itemCodeInput = root.querySelector<HTMLInputElement>('#item-code');
  const quantityInput = root.querySelector<HTMLInputElement>('#quantity');
  const durationInput = root.querySelector<HTMLInputElement>('#duration-days');
  const lockdownToggle = root.querySelector<HTMLInputElement>('#lab-lockdown');
  const resetBtn = root.querySelector<HTMLButtonElement>('#reset-btn');
  const catalogBody = root.querySelector<HTMLTableSectionElement>('#catalog-tbody');
  const resultContainer = root.querySelector<HTMLElement>('#result-container');

  if (
    !form ||
    !itemCodeInput ||
    !quantityInput ||
    !durationInput ||
    !lockdownToggle ||
    !resetBtn ||
    !catalogBody ||
    !resultContainer
  ) {
    throw new Error('Required DOM elements for MakerLab-B204 Inventory Checker were not found.');
  }

  renderCatalogTable(catalogBody, LAB_CATALOG, (code) => {
    itemCodeInput.value = code;
    itemCodeInput.focus();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = checkEquipmentAvailability({
      itemCode: itemCodeInput.value,
      quantity: quantityInput.value,
      durationDays: durationInput.value,
      labLockdown: lockdownToggle.checked,
    });
    renderCheckResult(resultContainer, result);
  });

  resetBtn.addEventListener('click', () => {
    itemCodeInput.value = DEFAULT_FORM_VALUES.itemCode;
    quantityInput.value = DEFAULT_FORM_VALUES.quantity;
    durationInput.value = DEFAULT_FORM_VALUES.durationDays;
    lockdownToggle.checked = DEFAULT_FORM_VALUES.labLockdown;
    renderIdleResult(resultContainer);
  });
}

if (typeof document !== 'undefined' && document.querySelector('#checkout-form')) {
  mountApp(document);
}
