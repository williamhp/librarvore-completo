const KEY = 'librarvore:preferencias';
const DEFAULTS = Object.freeze({ tamanho: 'medio', tema: 'claro' });

const preferencesModel = {
  read() {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
    catch { return { ...DEFAULTS }; }
  },
  save(preferences) {
    const next = { ...DEFAULTS, ...preferences };
    localStorage.setItem(KEY, JSON.stringify(next));
    document.documentElement.dataset.tema = next.tema;
    document.documentElement.dataset.tamanho = next.tamanho;
    return next;
  },
  reset() { return this.save(DEFAULTS); },
};

export default preferencesModel;
