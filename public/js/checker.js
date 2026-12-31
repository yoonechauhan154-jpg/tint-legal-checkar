/* Tiny progressive-enhancement checker (<3KB). No framework. */
(() => {
  async function boot() {
    let DATA = [];
    try {
      const r = await fetch('/data/states.json');
      DATA = await r.json();
    } catch { return; }
    document.querySelectorAll('[data-checker-form]').forEach((form) => init(form, DATA));
  }
  function findState(DATA, name) {
    const q = (name || '').trim().toLowerCase();
    return DATA.find((s) => s.name.toLowerCase() === q || s.slug === q || s.abbr.toLowerCase() === q);
  }
  function verdict(user, min, reflectance = null, maxReflectance = null) {
    const hasVLT = typeof user === 'number' && Number.isFinite(user);
    const hasReflectance = typeof reflectance === 'number' && Number.isFinite(reflectance);
    const hasVLTLimit = min !== null && min !== undefined;
    const hasReflectanceLimit = maxReflectance !== null && maxReflectance !== undefined && Number.isFinite(maxReflectance);
    if (!hasVLT && !hasReflectance) return 'UNKNOWN';
    if (!hasVLTLimit && !hasReflectanceLimit) return 'UNKNOWN';
    if (hasVLTLimit && min >= 100) return hasVLT && user >= 100 ? 'LEGAL' : 'CONDITIONAL';
    if (hasVLTLimit && hasVLT && (min <= 0 || user >= min)) return 'LEGAL';
    if (hasReflectanceLimit) {
      if (hasReflectance && reflectance <= maxReflectance) return 'LEGAL';
      if (!hasReflectance) return 'UNKNOWN';
    }
    if (!hasVLTLimit || !hasVLT) return 'UNKNOWN';
    return 'ILLEGAL';
  }
  /* A window legal on its numbers alone can still need a separate documented
     requirement (e.g. Illinois rear windows need compliant side mirrors per
     12-503(b-5)). Never soften UNKNOWN or ILLEGAL. */
  function applyCondition(v, hasCondition) {
    if (!hasCondition) return v;
    return v === 'LEGAL' ? 'CONDITIONAL' : v;
  }
  /* Wording note: a verdict here is a comparison against the limit recorded for that
     window, not a legal opinion, so the labels say "meets the stated limit" rather than
     "legal" or anything stronger. Nothing on this site is guaranteed — officers use
     different meters and enforcement varies. */
  function label(v) {
    return v === 'LEGAL' ? '✅ MEETS THE STATED LIMIT'
      : v === 'ILLEGAL' ? '⛔ BELOW THE STATED LIMIT'
        : v === 'CONDITIONAL' ? '⚠️ MEETS THE STATED LIMIT — CONDITIONS APPLY'
          : '❓ UNKNOWN — not yet verified';
  }
  function init(form, DATA) {
    const preset = form.dataset.preset || '';
    const root = form.closest('section');
    const result = root.querySelector('[data-result]');
    const details = root.querySelector('[data-details]');
    const slider = root.querySelector('[data-vlt-slider]');
    const vlt = form.querySelector('input[name="vlt"]');
    const reflectance = form.querySelector('input[name="reflectance"]');
    const stateInput = form.querySelector('input[name="state"]');
    const get = (n) => form.querySelector(`[name="${n}"]`).value;
    function check() {
      const s = findState(DATA, stateInput.value) || DATA.find((x) => x.slug === preset);
      const vehicle = get('vehicle'), window = get('window'), user = parseFloat(vlt.value);
      const measuredReflectance = reflectance.value.trim() === '' ? null : Number(reflectance.value);
      if ((!Number.isNaN(user) && (user < 0 || user > 100)) || (measuredReflectance !== null && (!Number.isFinite(measuredReflectance) || measuredReflectance < 0 || measuredReflectance > 100))) {
        result.className = 'verdict UNKNOWN'; result.textContent = 'Enter measurements from 0 to 100%.'; details.textContent = ''; return;
      }
      const med = get('medical') === 'yes', color = get('color');
      if (!s) { result.className = 'verdict UNKNOWN'; result.textContent = 'Pick a US state first.'; return; }
      try { localStorage.setItem('tint-state', s.slug); } catch {}
      const wins = window === 'all' ? ['windshield', 'frontSide', 'backSide', 'rear'] : [window];
      let worst = 'LEGAL';
      const rows = wins.map((w) => {
        const rule = s[vehicle][w];
        let v = verdict(user, rule.minVLT, measuredReflectance, rule.maxReflectance);
        // Mirror/mounting conditions (e.g. Illinois 12-503(b-5)) downgrade a bare LEGAL.
        if (rule.requiresCondition) v = applyCondition(v, true);
        let note = rule.requiresCondition && v === 'CONDITIONAL' && rule.condition ? ` — ${rule.condition}` : '';
        if (rule.maxReflectance !== undefined) {
          note = ` — VLT ≥${rule.minVLT}% OR reflectance ≤${rule.maxReflectance}%; yours ${Number.isFinite(user) ? user + '% VLT' : 'VLT unknown'}, ${measuredReflectance === null ? 'reflectance unknown' : measuredReflectance + '% reflectance'}`;
          if (v === 'UNKNOWN') note += ' — measure the missing value to check the alternate condition';
        } else if (v === 'UNKNOWN') note = ' (measurement or limit not yet verified)';
        else if (v === 'LEGAL' && rule.minVLT !== null) note = ` — stated limit ≥${rule.minVLT}%, yours ${user}%`;
        else if (v === 'ILLEGAL') note = ` — stated limit ≥${rule.minVLT}%, yours ${user}% (${(rule.minVLT - user).toFixed(0)}% below it)`;
        if (v === 'ILLEGAL' && med && s.medicalExemption && s.medicalExemption.allowed === true) { v = 'CONDITIONAL'; note += ' — medical exemption may apply'; }
        // Applied last so the condition text is never overwritten by the VLT note above.
        if (rule.requiresCondition) {
          v = applyCondition(v, true);
          if (v === 'CONDITIONAL' && rule.condition) note += ` — ${rule.condition}`;
        }
        if (v === 'ILLEGAL') worst = 'ILLEGAL';
        else if (v === 'CONDITIONAL' && worst === 'LEGAL') worst = 'CONDITIONAL';
        else if (v === 'UNKNOWN' && worst === 'LEGAL') worst = 'UNKNOWN';
        return `<li><strong>${w}</strong>: ${label(v)}${note}</li>`;
      });
      let extra = '';
      if (color && (s.prohibitedColors || []).some((c) => !c.includes('TODO') && color.toLowerCase().includes(c.toLowerCase().replace(/s$/, '')))) {
        extra = `<br />⚠️ ${color} film may be prohibited in ${s.name}.`;
        if (worst === 'LEGAL') worst = 'CONDITIONAL';
      }
      result.className = 'verdict ' + worst;
      // The small print states what the comparison is: against the limit on record, not a
      // legal opinion, and never a guarantee.
      result.innerHTML = `${label(worst)} — ${s.name} <small>Lower % = darker. ${s.lastVerified && !String(s.lastVerified).includes('TODO') ? 'Limit last verified ' + s.lastVerified + '.' : 'Limits pending verification — confirm with DMV/statute.'} This compares your reading with the limit on record; it is not legal advice and not a guarantee — verify with your state DMV or statute.${extra}</small>`;
      details.innerHTML = `<ul>${rows.join('')}</ul><p><a href="/window-tint-laws/${s.slug}/">Full ${s.name} limits, exemptions &amp; sources →</a></p>`;
      const url = new URL(location.href);
      url.searchParams.set('state', s.slug); url.searchParams.set('vehicle', vehicle);
      url.searchParams.set('window', window); url.searchParams.set('vlt', String(user));
      if (measuredReflectance === null) url.searchParams.delete('reflectance');
      else url.searchParams.set('reflectance', String(measuredReflectance));
      history.replaceState(null, '', url);
    }
    form.addEventListener('submit', (e) => { e.preventDefault(); check(); });
    root.querySelectorAll('[data-chip]').forEach((b) => b.addEventListener('click', () => { vlt.value = b.dataset.chip; if (slider) slider.value = b.dataset.chip; check(); }));
    if (slider) slider.addEventListener('input', () => { vlt.value = slider.value; });
    vlt.addEventListener('input', () => { if (slider) slider.value = vlt.value; });
    root.querySelector('[data-share]').addEventListener('click', async (e) => {
      check();
      const btn = e.currentTarget;
      try { await navigator.clipboard.writeText(location.href); btn.textContent = 'Copied!'; setTimeout(() => (btn.textContent = 'Copy share link'), 1500); }
      catch { prompt('Copy this link:', location.href); }
    });
    root.querySelector('[data-print]').addEventListener('click', () => window.print());
    const q = new URLSearchParams(location.search);
    if (q.get('state')) { const s = DATA.find((x) => x.slug === q.get('state')); if (s) stateInput.value = s.name; }
    else { try { const last = localStorage.getItem('tint-state'); if (last && !stateInput.value) { const s = DATA.find((x) => x.slug === last); if (s) stateInput.value = s.name; } } catch {} }
    if (q.get('vehicle')) form.querySelector('[name="vehicle"]').value = q.get('vehicle');
    if (q.get('window')) form.querySelector('[name="window"]').value = q.get('window');
    if (q.get('vlt')) { vlt.value = q.get('vlt'); if (slider) slider.value = q.get('vlt'); }
    if (q.has('reflectance')) reflectance.value = q.get('reflectance');
    if (q.get('state') || q.get('vlt') || q.has('reflectance')) check();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
