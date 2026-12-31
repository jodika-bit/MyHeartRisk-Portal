/* Pilot Sarawak (Digital Nudge SRWK) data for dashboard.html and pilot-slide.html.
   Live: GET API_URL?action=pilot&key=... reads the "Data LOW" and "Data MOD-HIGH" tabs of the Google Sheet
   "MyHeartRisk Sarawak - Pemantauan Digital Nudge" and returns counts only (no names, phones or IDs).
   SNAPSHOT is shown when there is no access key or the backend cannot be reached. */
window.MHR_PILOT = (function () {
  const SNAPSHOT = { asOf: '2026-12-31', live: false, urgent: 2, d0Dated: 0, cohorts: [
    { k: 'Risiko rendah (LOW)', n: 48, cats: { LOW: 48 }, sites: { 'Rumah panjang Lubok Antu': 40, Engkilili: 8 },
      steps: [['D0 Pautan keputusan', 48], ['D0 Mesej risiko rendah', 48], ['D7 Tip berjalan', 48], ['D14 Cabaran minuman', 48], ['D28 Semakan dihantar', 48], ['D28 Jawapan diterima', 17], ['D35 Tip sayur', 48], ['D49 Tip tidur', 48], ['D56 Semakan dihantar', 48], ['D56 Jawapan diterima', 13], ['D70 Tip tabiat sihat', 48], ['D90 Maklum balas akhir', 48], ['D90 Pautan SUS', 48], ['D90 Jawapan diterima', 7], ['SUS dilengkapkan', 1]] },
    { k: 'Sederhana + Tinggi', n: 53, cats: { MODERATE: 25, HIGH: 25, 'HIGH (pernah MI)': 3 }, sites: { 'Rumah panjang Lubok Antu': 45, Engkilili: 8 },
      steps: [['D0 Pautan keputusan', 48], ['D0 Surat rujukan', 48], ['D30 Soalan susulan', 48], ['D30 Jawapan diterima', 17], ['Lokasi pemeriksaan dilaporkan', 4], ['Dokumen dimuat naik', 1], ['D90 Soalan akhir', 47], ['D90 Jawapan diterima', 11], ['D90 Pautan SUS', 47], ['SUS dilengkapkan', 0]],
      outcome: { d30Replied: 17, done: 11, verified: 1 } }] };
  function summary(P) {
    const n = P.cohorts.reduce((a, c) => a + c.n, 0);
    const d0 = P.cohorts.reduce((a, c) => a + ((c.steps[0] || [])[1] || 0), 0);
    const ref = P.cohorts.reduce((a, c) => a + ((c.steps.find(s => /surat rujukan/i.test(s[0])) || [])[1] || 0), 0);
    const sub = c => { const m = c.cats || {}; const mod = m.MODERATE || 0, mi = m['HIGH (pernah MI)'] || 0, hi = (m.HIGH || 0) + mi;
      return (mod || hi) && !m.LOW ? `${mod} sederhana · ${hi} tinggi${mi ? ` (${mi} pernah MI)` : ''}` : ''; };
    const sites = c => Object.entries(c.sites || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ');
    const oc = P.cohorts.find(c => c.outcome);
    const outcome = oc ? Object.assign({ n: oc.n, pct: oc.n ? Math.round(100 * oc.outcome.done / oc.n) : 0 }, oc.outcome) : null;
    const later = P.cohorts.some(c => c.steps.some(s => /^D(7|14|28|30)\b/.test(s[0]) && s[1] > 0));
    const d90 = P.cohorts.some(c => c.steps.some(s => /^D90/.test(s[0]) && s[1] > 0));
    const stage = d90 ? 4 : later ? 3 : 2;
    return { n, d0, ref, pct: n ? Math.round(100 * d0 / n) : 0, sub, sites, outcome, stage };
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
