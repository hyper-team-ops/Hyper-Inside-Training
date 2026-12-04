(() => {
  const root = document.documentElement;
  const choices = {
    language: { key: 'hyperteam.training.portal.language', options: ['en', 'ar'], fallback: 'en' },
    theme: { key: 'hyperteam.training.portal.theme', options: ['dark', 'light'], fallback: 'dark' },
  };

  function apply(name, value) {
    if (name === 'language') {
      root.lang = value;
      root.dir = value === 'ar' ? 'rtl' : 'ltr';
    } else {
      root.dataset.theme = value;
      document.querySelector('meta[name="theme-color"]').content = value === 'dark' ? '#2B3439' : '#FAF9F6';
    }
  }

  for (const [name, choice] of Object.entries(choices)) {
    let saved;
    try { saved = localStorage.getItem(choice.key); } catch { /* Storage may be unavailable. */ }
    apply(name, choice.options.includes(saved) ? saved : choice.fallback);
  }

  window.addEventListener('storage', event => {
    if (event.storageArea !== localStorage) return;
    for (const [name, choice] of Object.entries(choices)) {
      if (event.key !== null && event.key !== choice.key) continue;
      const value = choice.options.includes(event.newValue) ? event.newValue : choice.fallback;
      apply(name, value);
    }
    document.dispatchEvent(new Event('portal-preferences'));
  });

  window.setPortalPreference = (name, value) => {
    const choice = choices[name];
    if (!choice?.options.includes(value)) return;
    apply(name, value);
    try { localStorage.setItem(choice.key, value); } catch { /* Keep the current page usable. */ }
    document.dispatchEvent(new Event('portal-preferences'));
  };
})();
