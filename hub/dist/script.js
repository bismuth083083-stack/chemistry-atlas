(() => {
  const input = document.getElementById('hub-filter');
  const cards = [...document.querySelectorAll('#space-grid .space-card')];
  const rows = [...document.querySelectorAll('#recent-list .recent-row')];
  if (!input) return;

  function applyFilter() {
    const q = input.value.trim().toLowerCase();
    for (const el of [...cards, ...rows]) {
      const hay = ((el.dataset.search || '') + ' ' + el.textContent).toLowerCase();
      el.classList.toggle('is-hidden', Boolean(q) && !hay.includes(q));
    }
  }
  input.addEventListener('input', applyFilter);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      input.focus();
      input.select();
    } else if (e.key === 'Escape' && document.activeElement === input) {
      input.value = '';
      applyFilter();
      input.blur();
    }
  });
})();
