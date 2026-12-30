(() => {
  'use strict';
  const id = 'G-G733CR089B';
  const key = 'bobo-website-analytics-v1';
  const disable = 'ga-disable-' + id;
  const privacy = new URL('privacy/#website-analytics', document.currentScript.src).href;
  let choice = null;
  let started = false;
  try { choice = localStorage.getItem(key); } catch (_) {}
  if (choice !== 'yes' && choice !== 'no') choice = null;
  window[disable] = choice !== 'yes';

  function start() {
    if (started || choice !== 'yes') return;
    started = true;
    window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    const gtag = function () { window.dataLayer.push(arguments); };
    const denied = {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
    gtag('consent','default',denied);
    gtag('consent','update',{...denied,analytics_storage:'granted'});
    gtag('js',new Date());
    let referrer = '';
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch (_) {}
    gtag('config',id,{
      allow_google_signals:false,allow_ad_personalization_signals:false,
      send_page_view:true,page_location:location.origin+location.pathname,
      page_referrer:referrer
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.append(tag);
  }

  function clearAnalyticsCookies() {
    const names = document.cookie.split(';').map(v=>v.trim().split('=')[0])
      .filter(n=>n==='_ga' || n.startsWith('_ga_'));
    const host = location.hostname;
    const paths = ['/', '/website/', '/website'];
    for (const n of names) for (const path of paths) {
      const expiry = n+'=; Max-Age=0; path='+path+'; SameSite=Lax';
      document.cookie = expiry;
      document.cookie = expiry+'; domain='+host;
      if (host === 'bobouniverse.app' || host.endsWith('.bobouniverse.app')) {
        document.cookie = expiry+'; domain=bobouniverse.app';
      }
    }
  }

  const panel = document.createElement('aside');
  panel.className = 'bobo-analytics-panel';
  panel.setAttribute('aria-label','Website analytics preferences');
  panel.innerHTML = '<strong>Website analytics</strong><p>Allow Google Analytics to measure visits? This is optional and helps us understand website traffic.</p><div class="bobo-analytics-actions"><button type="button" data-choice="yes">Allow analytics</button><button type="button" data-choice="no">Decline</button><a class="bobo-analytics-details">Privacy details</a></div>';
  panel.querySelector('a').href = privacy;
  panel.hidden = choice !== null;
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'bobo-analytics-settings';
  settings.textContent = 'Analytics preferences';

  function choose(value) {
    const wasStarted = started;
    choice = value;
    try { localStorage.setItem(key,value); } catch (_) {}
    panel.hidden = true;
    if (value === 'yes') start();
    else {
      window[disable] = true;
      clearAnalyticsCookies();
      if (wasStarted) location.reload();
    }
    settings.focus();
  }
  panel.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>choose(btn.dataset.choice)));
  settings.addEventListener('click',()=>{ panel.hidden = !panel.hidden; if (!panel.hidden) panel.querySelector('button').focus(); });
  document.body.append(panel);
  const nav = document.querySelector('footer .legal');
  if (nav) nav.append(settings);
  else {
    const wrap = document.createElement('p');
    wrap.className = 'bobo-analytics-settings-wrap';
    wrap.append(settings);
    document.body.append(wrap);
  }
  window.addEventListener('storage',event=>{
    if (event.key === key && event.newValue !== choice) {
      window[disable] = true;
      if (event.newValue !== 'yes') clearAnalyticsCookies();
      location.reload();
    }
  });
  start();
})();
