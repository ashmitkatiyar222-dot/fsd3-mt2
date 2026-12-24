// Keeps ARIA error state (aria-invalid + conditional aria-describedby) synchronized
// with native CSS :user-invalid, with a single polite live region for blur/change errors.

let liveRegion = null;
let announceTimer = null;
let announcedField = null;
const flagged = new WeakSet();
const announced = new WeakSet();
const fallbackDirty = new WeakMap();

const ensureLiveRegion = () => {
  if (liveRegion && document.body.contains(liveRegion)) return liveRegion;
  liveRegion = document.createElement('div');
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.className = 'visually-hidden';
  document.body.append(liveRegion);
  return liveRegion;
};

const spokenText = (node) => {
  if (!node) return '';
  const copy = node.cloneNode(true);
  copy.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.remove());
  copy.querySelectorAll('[role="img"][aria-label]').forEach((el) => {
    el.replaceWith(`${el.getAttribute('aria-label')}: `);
  });
  return copy.textContent.replace(/\s+/g, ' ').trim();
};

const linkError = (el, shown) => {
  const errorId = el.dataset?.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '')
    .split(/\s+/)
    .filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length > 0) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
};

const announceError = (el) => {
  const errorId = el.dataset?.error;
  if (!errorId) return;
  const errorNode = document.getElementById(errorId);
  if (!errorNode) return;
  const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
  const region = ensureLiveRegion();
  clearTimeout(announceTimer);
  region.textContent = '';
  announcedField = el;
  announceTimer = setTimeout(() => {
    region.textContent = label + spokenText(errorNode);
  }, 500);
};

const supportsUserInvalid = () =>
  typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('selector(:user-invalid)');

export const attachAccessibleValidation = (form) => {
  if (!form) return () => {};
  ensureLiveRegion();
  const useFallback = !supportsUserInvalid();

  const isControlInvalid = (el) => {
    if (useFallback) {
      return el.classList.contains('user-invalid-fallback');
    }
    try {
      return el.matches(':user-invalid');
    } catch {
      return false;
    }
  };

  const syncAria = (el, announce = false) => {
    if (!el?.matches?.('input, select, textarea')) return;
    const invalid = isControlInvalid(el);
    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        if (liveRegion) liveRegion.textContent = '';
      }
    }
  };

  const updateFallback = (el) => {
    const valid = el.validity.valid;
    el.classList.toggle('user-invalid-fallback', !valid);
    el.classList.toggle('user-valid-fallback', valid);
  };

  form.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

  const onBlur = (e) => {
    const el = e.target;
    if (useFallback && el.checkValidity) {
      const state = fallbackDirty.get(el) || { interacted: false, blurred: false };
      state.blurred = true;
      fallbackDirty.set(el, state);
      if (state.interacted) updateFallback(el);
    }
    syncAria(el, true);
  };

  const onInput = (e) => {
    const el = e.target;
    if (useFallback && el.checkValidity) {
      const state = fallbackDirty.get(el) || { interacted: false, blurred: false };
      state.interacted = true;
      fallbackDirty.set(el, state);
      if (state.blurred) updateFallback(el);
    }
    if (el.hasAttribute?.('aria-invalid')) syncAria(el);
  };

  const onChange = (e) => {
    const el = e.target;
    if (useFallback && el.checkValidity) {
      fallbackDirty.set(el, { interacted: true, blurred: true });
      updateFallback(el);
    }
    syncAria(el, true);
  };

  const onInvalid = (e) => {
    const el = e.target;
    if (useFallback && el.checkValidity) {
      fallbackDirty.set(el, { interacted: true, blurred: true });
      updateFallback(el);
    }
    announced.add(el);
    syncAria(el);
  };

  const onReset = () => {
    setTimeout(() => {
      [...form.elements].forEach((el) => {
        if (useFallback) {
          fallbackDirty.delete(el);
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
        }
        syncAria(el);
      });
    });
  };

  form.addEventListener('blur', onBlur, true);
  form.addEventListener('input', onInput);
  form.addEventListener('change', onChange, true);
  form.addEventListener('invalid', onInvalid, true);
  form.addEventListener('reset', onReset, true);

  return () => {
    form.removeEventListener('blur', onBlur, true);
    form.removeEventListener('input', onInput);
    form.removeEventListener('change', onChange, true);
    form.removeEventListener('invalid', onInvalid, true);
    form.removeEventListener('reset', onReset, true);
  };
};
