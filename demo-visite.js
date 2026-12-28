/* Visite de démonstration (GitHub Pages) : lecture seule. Chargé en premier sur chaque page. */
(function () {
  var D = window.__DEMO || { base: '', acct: '' };
  var ORIGIN = location.origin;
  var PUBLIC = /^\/(css|js|images|fonts|icons|vendor)\/|^\/(favicon\.ico|manifest\.webmanifest|robots\.txt)$/;

  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) { h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; } return h.toString(36); }
  function mapPath(path, query) {
    if (PUBLIC.test(path)) { return D.base + path; }
    var p = path.replace(/\/+$/, '');
    if (query) { p += '/q-' + hash(query); }
    return D.base + D.acct + p + '/';
  }
  function toStatic(url) {
    var u; try { u = new URL(url, location.href); } catch (e) { return url; }
    if (u.origin !== ORIGIN || u.pathname.indexOf(D.base + '/') === 0) { return url; }
    return mapPath(u.pathname, u.search.replace(/^\?/, ''));
  }

  function toast(text) {
    var t = document.getElementById('demo-toast');
    if (!t) {
      t = document.createElement('div'); t.id = 'demo-toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#1f2937;color:#fff;padding:12px 18px;border-radius:10px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);max-width:90vw;text-align:center';
      document.body.appendChild(t);
    }
    t.textContent = text || 'Démonstration en lecture seule : rien n\'est enregistré.';
    t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(function () { t.style.display = 'none'; }, 3500);
  }
  window.__demoToast = toast;

  // Pas de mode hors ligne ni d'envoi : la visite n'a pas de serveur.
  try { if (navigator.serviceWorker) { navigator.serviceWorker.register = function () { return new Promise(function () {}); }; } } catch (e) {}
  try { navigator.sendBeacon = function () { return true; }; } catch (e) {}

  var realFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    var u; try { u = new URL(url, location.href); } catch (e) { u = null; }
    if (u && u.origin === ORIGIN) {
      if (method !== 'GET' && method !== 'HEAD') {
        toast();
        return Promise.resolve(new Response(JSON.stringify({ message: 'Démonstration en lecture seule : rien n\'est enregistré.' }), { status: 403, headers: { 'Content-Type': 'application/json' } }));
      }
      return realFetch(toStatic(url), { credentials: 'same-origin' });
    }
    return realFetch ? realFetch(input, init) : Promise.reject(new Error('fetch'));
  };

  document.addEventListener('submit', function (e) {
    var f = e.target; var method = (f.getAttribute('method') || 'GET').toUpperCase();
    var action = f.getAttribute('action') || location.href;
    e.preventDefault(); e.stopImmediatePropagation();
    if (/deconnexion/.test(action)) { location.href = D.base + '/'; return; }
    if (method === 'GET') {
      var q = new URLSearchParams(new FormData(f)).toString();
      var target = new URL(action, location.href);
      location.href = target.pathname.replace(/\/+$/, '') + (q ? '/q-' + hash(q) : '') + '/';
      return;
    }
    toast();
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    var bar = document.createElement('div');
    bar.style.cssText = 'position:sticky;top:0;z-index:99998;background:#fef3c7;color:#78350f;border-bottom:1px solid #f59e0b;padding:8px 12px;font:14px/1.4 system-ui,sans-serif;text-align:center';
    var metiers = []; try { metiers = JSON.parse(localStorage.getItem('demo-metiers') || '[]'); } catch (e) {}
    var pour = metiers.length ? 'Visite pour : <strong>' + metiers.map(function (m) { return m.toLowerCase(); }).join(', ').replace(/[<>&]/g, '') + '</strong>' : 'Visite de démonstration';
    bar.innerHTML = pour + ' · on peut tout regarder, rien n\'est enregistré. · <a href="' + D.base + '/" style="color:#78350f;font-weight:600">Changer</a>';
    document.body.insertBefore(bar, document.body.firstChild);
  });
})();
