import type { CheckResult, EquipmentItem } from './types';

export const IDLE_RESULT_MESSAGE =
  'Enter equipment code, quantity, and loan duration, then click Check Availability.';

export function renderCatalogTable(
  tbody: HTMLTableSectionElement,
  catalog: readonly EquipmentItem[],
  onSelectCode: (code: string) => void
): void {
  const rows: HTMLTableRowElement[] = [];

  for (const item of catalog) {
    const tr = document.createElement('tr');
    tr.className = 'catalog-row';
    tr.dataset.code = item.itemCode;

    const codeTd = document.createElement('td');
    const codeBtn = document.createElement('button');
    codeBtn.type = 'button';
    codeBtn.className = 'code-btn';
    codeBtn.textContent = item.itemCode;
    codeBtn.addEventListener('click', () => onSelectCode(item.itemCode));
    codeTd.appendChild(codeBtn);

    const nameTd = document.createElement('td');
    nameTd.textContent = item.name;

    const catTd = document.createElement('td');
    catTd.textContent = item.category;

    const stockTd = document.createElement('td');
    stockTd.className = 'num';
    stockTd.textContent = String(item.availableStock);

    const maxTd = document.createElement('td');
    maxTd.className = 'num';
    maxTd.textContent = String(item.maxPerRequest);

    const statusTd = document.createElement('td');
    const pill = document.createElement('span');
    if (item.underMaintenance) {
      pill.className = 'pill pill-warn';
      pill.textContent = 'Under Maintenance';
    } else if (item.availableStock === 0) {
      pill.className = 'pill pill-danger';
      pill.textContent = 'Out of Stock';
    } else {
      pill.className = 'pill pill-ok';
      pill.textContent = 'Active';
    }
    statusTd.appendChild(pill);

    tr.append(codeTd, nameTd, catTd, stockTd, maxTd, statusTd);
    rows.push(tr);
  }

  tbody.replaceChildren(...rows);
}

export function renderIdleResult(container: HTMLElement): void {
  container.className = 'result-card result-idle';
  container.replaceChildren(document.createTextNode(IDLE_RESULT_MESSAGE));
}

export function renderCheckResult(container: HTMLElement, result: CheckResult): void {
  const statusClass =
    result.status === 'APPROVED'
      ? 'result-approved'
      : result.status === 'UNAVAILABLE'
        ? 'result-unavailable'
        : 'result-invalid';

  container.className = `result-card ${statusClass}`;

  const header = document.createElement('div');
  header.className = 'result-header';

  const statusBadge = document.createElement('span');
  statusBadge.className = 'status-badge';
  statusBadge.dataset.testid = 'status-badge';
  statusBadge.textContent = result.status;

  const reasonCode = document.createElement('code');
  reasonCode.className = 'reason-code';
  reasonCode.dataset.testid = 'reason-code';
  reasonCode.textContent = result.reasonCode;

  header.append(statusBadge, reasonCode);

  const messageP = document.createElement('p');
  messageP.className = 'result-message';
  messageP.dataset.testid = 'result-message';
  messageP.textContent = result.message;

  const nodes: HTMLElement[] = [header, messageP];

  if (result.projectedRemaining !== null) {
    const metaDiv = document.createElement('div');
    metaDiv.className = 'meta-line';
    const strong = document.createElement('strong');
    strong.textContent = 'Projected Remaining Stock: ';
    metaDiv.append(
      strong,
      document.createTextNode(`${result.projectedRemaining} unit(s) (read-only simulation)`)
    );
    nodes.push(metaDiv);
  }

  container.replaceChildren(...nodes);
}
