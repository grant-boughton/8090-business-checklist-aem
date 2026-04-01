export default async function decorate(block) {
  // 1) Fetch the JSON generated from your step-cards sheet
  const res = await fetch('/content/step-cards.json');

  if (!res.ok) {
    block.textContent = `Could not load step cards JSON (HTTP ${res.status})`;
    return;
  }

  const json = await res.json();

  // 2) Validate expected JSON shape
  const rows = json?.data;
  if (!Array.isArray(rows) || rows.length === 0) {
    block.textContent = 'No step cards found in JSON (data array is empty).';
    return;
  }

  // 3) Render simple cards
  const container = document.createElement('div');
  container.className = 'step-cards';

  rows.forEach((card) => {
    const el = document.createElement('div');
    el.className = 'step-card';

    const title = card.title ?? '(No title)';
    const description = card.description ?? '';
    const url = card.url;

    el.innerHTML = `
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(description)}</p>
      ${url ? `<p><a href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer">Learn more</a></p>` : ''}
    `;

    container.appendChild(el);
  });

  // 4) Replace the block content with the rendered cards
  block.replaceChildren(container);
}

// Small safety helpers to avoid HTML injection from content
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[m]));
}
function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, '&quot;');
}
