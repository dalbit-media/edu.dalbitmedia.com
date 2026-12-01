import { getInstitutionWarning } from './institution-risk.js';

export function institutionWarning(u, escape) {
  const warning = getInstitutionWarning(u);
  return warning ? `<button type="button" class="institution-warning ${warning.kind}" data-institution-warning="${escape(warning.text)}" aria-label="${escape(`${u.name}: ${warning.label}`)}" aria-describedby="institution-warning-tooltip"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5m0 3v1"/></svg></button>` : '';
}

export function initializeInstitutionWarnings() {
  const tooltip = document.createElement('div');
  tooltip.id = 'institution-warning-tooltip';
  tooltip.className = 'institution-warning-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  const topLayer = typeof tooltip.showPopover === 'function';
  if (topLayer) tooltip.popover = 'manual';
  else tooltip.hidden = true;
  document.body.append(tooltip);
  let active;
  let pinned = false;
  function hide() {
    if (topLayer && tooltip.matches(':popover-open')) tooltip.hidePopover();
    if (!topLayer) tooltip.hidden = true;
    active = undefined; pinned = false;
  }
  function show(button) {
    active = button;
    tooltip.textContent = button.dataset.institutionWarning;
    if (topLayer && !tooltip.matches(':popover-open')) tooltip.showPopover();
    if (!topLayer) tooltip.hidden = false;
    const rect = button.getBoundingClientRect();
    const box = tooltip.getBoundingClientRect();
    tooltip.style.left = `${Math.max(8, Math.min(rect.left, innerWidth - box.width - 8))}px`;
    const top = rect.bottom + box.height + 16 <= innerHeight ? rect.bottom + 8 : rect.top - box.height - 8;
    tooltip.style.top = `${Math.max(8, Math.min(top, innerHeight - box.height - 8))}px`;
  }
  document.addEventListener('pointerover', event => {
    const button = event.target.closest('[data-institution-warning]');
    if (button && !pinned) show(button);
  });
  document.addEventListener('pointerout', event => {
    if (active && !pinned && !active.contains(event.relatedTarget) && !tooltip.contains(event.relatedTarget) && document.activeElement !== active) hide();
  });
  document.addEventListener('focusin', event => {
    if (event.target.matches('[data-institution-warning]')) { pinned = false; show(event.target); }
  });
  document.addEventListener('focusout', event => { if (event.target === active) hide(); });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-institution-warning]');
    if (!button) hide();
    else if (active === button && pinned) hide();
    else { show(button); pinned = true; }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) {
      hide(); event.preventDefault(); event.stopImmediatePropagation();
    }
  }, true);
  document.addEventListener('scroll', event => {
    if (event.target === tooltip) return;
    if (active && document.activeElement === active) {
      const rect = active.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top <= innerHeight) { show(active); return; }
    }
    hide();
  }, true);
  window.addEventListener('resize', hide);
  window.addEventListener('hashchange', hide);
}
