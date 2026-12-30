(() => {
  'use strict';
  const products = ['bobomusic','bobosnakeandladder','bobostop','bobopop','boboknock'];
  const validCount = n => Number.isSafeInteger(n) && n >= 0;
  const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
  const fmt = new Intl.NumberFormat('en-US');
  const dateFmt = new Intl.DateTimeFormat('en-US', {dateStyle:'medium',timeZone:'UTC'});
  function show(selector, count) {
    const el = document.querySelector(selector);
    if (!el || !validCount(count)) return false;
    el.querySelector('strong').textContent = fmt.format(count);
    el.hidden = false;
    return true;
  }
  function note(selector, value) {
    const el = document.querySelector(selector);
    if (el) {el.textContent = value; el.hidden = false;}
  }
  fetch(new URL('./data/public-statistics.json', document.baseURI), {cache:'no-cache'})
    .then(response => {if (!response.ok) throw new Error('Statistics unavailable'); return response.json();})
    .then(data => {
      if (data.schemaVersion !== 1) return;
      const d = data.downloads;
      if (d && d.metric === 'google_play_first_time_user_acquisitions_cumulative' && validDate(d.through) && products.every(key => validCount(d.products?.[key]))) {
        products.forEach(key => show('[data-product-downloads="'+key+'"]', d.products[key]));
        const total = products.reduce((sum, key) => sum + d.products[key], 0);
        show('[data-total-downloads]', total);
        note('[data-stats-note]', 'Google Play first-time installs, including test installs; through '+dateFmt.format(new Date(d.through)) + '.');
      }
      const v = data.visitors;
      if (v && v.metric === 'ga4_total_users' && validDate(v.since) && validDate(v.through) && v.since <= v.through && validCount(v.count)) {
        show('[data-visitors]', v.count);
        note('[data-visitors-note]', 'Analytics-measured visitors (consenting browsers) since '+dateFmt.format(new Date(v.since))+'; through '+dateFmt.format(new Date(v.through))+'.');
      }
      const stats = document.querySelector('.public-stats');
      if (stats && stats.querySelector('.stat-item:not([hidden])')) stats.hidden = false;
    }).catch(() => { /* Do not show invented or stale placeholder numbers. */ });
})();
