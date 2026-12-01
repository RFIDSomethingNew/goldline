/* GoldLine ads loader.
   Nothing loads until config.js has adsenseClient set to your publisher ID (ca-pub-...).
   - Adds the AdSense account meta tag and script (needed for site verification and Auto ads).
   - Requests non-personalized ads (the audience includes kids).
   - Fills <div class="adslot" data-ad="name"> boxes with display units when adSlots[name] is set,
     only once the box is on screen in the current view (hash-routed pages hide inactive views). */
(function () {
  var C = window.GOLDLINE_CONFIG || {};
  var client = (C.adsenseClient || '').trim();
  if (!/^ca-pub-\d{10,20}$/.test(client)) return;

  if (!document.querySelector('meta[name="google-adsense-account"]')) {
    var m = document.createElement('meta');
    m.name = 'google-adsense-account';
    m.content = client;
    document.head.appendChild(m);
  }

  window.adsbygoogle = window.adsbygoogle || [];
  window.adsbygoogle.requestNonPersonalizedAds = 1;

  if (document.querySelector('script[src*="adsbygoogle.js"]')) { /* already in the page head */ } else {
  var s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(client);
  document.head.appendChild(s);
  }

  var slots = C.adSlots || {};
  function fill() {
    document.querySelectorAll('.adslot:not([data-filled])').forEach(function (box) {
      var id = slots[box.dataset.ad];
      if (!id || box.offsetParent === null || box.clientWidth < 250) return;
      box.dataset.filled = '1';
      box.classList.add('on');
      var ins = document.createElement('ins');
      ins.className = 'adsbygoogle';
      ins.style.display = 'block';
      ins.setAttribute('data-ad-client', client);
      ins.setAttribute('data-ad-slot', id);
      ins.setAttribute('data-ad-format', 'auto');
      ins.setAttribute('data-full-width-responsive', 'true');
      box.appendChild(ins);
      try { window.adsbygoogle.push({}); } catch (e) {}
    });
  }
  function later() { setTimeout(fill, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  addEventListener('hashchange', later);
})();
