// Stopnja ločljivosti: gostota mrež, teksture, sence, načrti na mizi, atlas poliranja in nadvzorčenje izrisa. Velja od zagona strani.
const KAKOVOSTI = {
  low: { ime: 'Standard', fino: 1.15, ss: 1, sen: 2048, list: 1.4, tek: 1, pt: 768, msaa: 4, ao: 2, sv: [12, 20] },
  high: { ime: 'High', fino: 1.7, ss: 1.35, sen: 4096, list: 2, tek: 2, pt: 1024, msaa: 4, ao: 1, sv: [16, 32] },
  ultra: { ime: 'Ultra', fino: 2.4, ss: 1.8, sen: 8192, list: 2.8, tek: 3, pt: 1536, msaa: 8, ao: 1, sv: [20, 48] },
};
const KAK_ID = (() => { try { const q = localStorage.getItem('delavnica-q'); if (KAKOVOSTI[q]) return q; } catch { } return 'high'; })();
globalThis.KAK = KAKOVOSTI[KAK_ID];
