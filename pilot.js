/* Pilot Sarawak (Digital Nudge SRWK) data for dashboard.html and pilot-slide.html.
   Live: GET API_URL?action=pilot&key=... reads the "Pantau LOW" and "Pantau MOD-HIGH" tabs of
   MyHeartRisk_MessageTemplate-Schedule and returns counts only (no names, phones or IDs).
   SNAPSHOT is shown when there is no access key or the backend cannot be reached. */
window.MHR_PILOT = (function () {
  const SNAPSHOT = { asOf: '2026-12-03', live: false, urgent: 2, d0Dated: 0, cohorts: [
    { k: 'Risiko rendah (LOW)', n: 40, cats: { LOW: 40 }, steps: [['D0 Pautan keputusan', 38], ['D0 Mesej risiko rendah', 38], ['D7 Tip berjalan', 0], ['D14 Cabaran minuman', 0], ['D28 Semakan dihantar', 0], ['D35 Tip sayur', 0], ['D49 Tip tidur', 0], ['D56 Semakan dihantar', 0], ['D70 Tip tabiat sihat', 0], ['D90 Maklum balas akhir', 0], ['D90 Pautan SUS', 0], ['SUS dilengkapkan', 0]] },
    { k: 'Sederhana + Tinggi', n: 45, cats: { MODERATE: 24, HIGH: 18, 'HIGH (pernah MI)': 3 }, steps: [['D0 Pautan keputusan', 37], ['D0 Surat rujukan', 37], ['D30 Soalan susulan', 0], ['Dokumen dimuat naik', 0], ['D90 Soalan akhir', 0], ['D90 Pautan SUS', 0], ['SUS dilengkapkan', 0]] }] };
  function summary(P) {
    const n = P.cohorts.reduce((a, c) => a + c.n, 0);
    const d0 = P.cohorts.reduce((a, c) => a + ((c.steps[0] || [])[1] || 0), 0);
    const ref = P.cohorts.reduce((a, c) => a + ((c.steps.find(s => /surat rujukan/i.test(s[0])) || [])[1] || 0), 0);
    const sub = c => { const m = c.cats || {}; const mod = m.MODERATE || 0, mi = m['HIGH (pernah MI)'] || 0, hi = (m.HIGH || 0) + mi;
      return (mod || hi) && !m.LOW ? `${mod} sederhana · ${hi} tinggi${mi ? ` (${mi} pernah MI)` : ''}` : ''; };
    const later = P.cohorts.some(c => c.steps.some(s => /^D(7|14|28|30)\b/.test(s[0]) && s[1] > 0));
    const d90 = P.cohorts.some(c => c.steps.some(s => /^D90/.test(s[0]) && s[1] > 0));
    const stage = d90 ? 4 : later ? 3 : 2;
    return { n, d0, ref, pct: n ? Math.round(100 * d0 / n) : 0, sub, stage };
  }
  async function load() {
    const cfg = window.MHR_CONFIG || {}; let key = '';
    try { key = localStorage.getItem('mhr_key') || ''; } catch (e) {}
    if (!cfg.API_URL || !key) return SNAPSHOT;
    try {
      const r = await (await fetch(cfg.API_URL + '?action=pilot&key=' + encodeURIComponent(key))).json();
      if (!r.ok || !r.pilot || !r.pilot.cohorts || !r.pilot.cohorts.length) throw new Error(r.error || 'empty');
      return Object.assign({ live: true }, r.pilot);
    } catch (e) { return Object.assign({ error: String(e.message || e) }, SNAPSHOT); }
  }
  return { SNAPSHOT, summary, load };
})();
