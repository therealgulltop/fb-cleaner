// ==UserScript==
// @name         FB Cleaner (Desktop)
// @version      53
// @namespace    https://github.com/therealgulltop/fb-cleaner
// @description  Hides Facebook ads, Follow/Join suggestions, suggestion blocks and the Reels tray on the desktop site.
// @updateURL    https://raw.githubusercontent.com/therealgulltop/fb-cleaner/main/fb-cleaner-desktop.user.js
// @downloadURL  https://raw.githubusercontent.com/therealgulltop/fb-cleaner/main/fb-cleaner-desktop.user.js
// @match        https://www.facebook.com/*
// @run-at       document-idle
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @connect      blog.throbs.net
// ==/UserScript==
// For Facebook's DESKTOP layout (does nothing on the mobile layout).
// Ads and Follow/Join posts are hidden with Facebook's own hide button.  Suggestion blocks, the Reels tray and
// "Something went wrong" tiles have no hide button, so they're collapsed on screen only.
// Click the FB Cleaner logo (bottom-left) for settings; they're remembered in this browser.
(() => {
  // FB Cleaner has moved into Feed Cleaner.  Give that script a moment to start: when it's installed, this one does nothing.
  setTimeout(() => {
  if (document.documentElement.dataset.feedCleaner) return;
  if (document.documentElement.dataset.fbcdRunning) return; // another copy of this script is already running
  document.documentElement.dataset.fbcdRunning = '53';
  // ---- FB Cleaner has moved into Feed Cleaner (one script for Facebook and LinkedIn): offer it; a dismissal lasts a week ----
  setTimeout(() => {
    const K = 'fc-moved-dismissed';
    try { if (Date.now() - (+localStorage.getItem(K) || 0) < 7 * 864e5) return; } catch (e) {}
    if (document.documentElement.dataset.feedCleaner || document.querySelector('.fc-moved') || document.querySelector('[data-mcomponent]')) return;
    const mk = (tag, css, text) => { const e = document.createElement(tag); e.style.cssText = css; e.textContent = text; return e; };
    const b = mk('div', 'position:fixed;left:12px;right:12px;top:12px;z-index:10001;max-width:560px;margin:0 auto;padding:12px 14px;border-radius:10px;background:#242526;color:#e4e6eb;font:14px/1.4 system-ui,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.6);display:flex;gap:12px;align-items:center', '');
    b.className = 'fc-moved';
    const a = mk('a', 'flex:none;padding:6px 12px;border-radius:6px;background:#e0245e;color:#fff;font-weight:600;text-decoration:none', 'Install');
    a.target = '_blank'; a.rel = 'noopener'; a.href = 'https://raw.githubusercontent.com/therealgulltop/feed-cleaner/main/feed-cleaner.user.js';
    const x = mk('span', 'flex:none;cursor:pointer;color:#b0b3b8;font-size:18px;padding:0 4px', '\u2715');
    x.setAttribute('role', 'button'); x.title = 'Dismiss';
    x.addEventListener('click', () => { b.remove(); try { localStorage.setItem(K, Date.now()); } catch (e) {} });
    b.append(mk('div', 'flex:1', 'FB Cleaner is now Feed Cleaner: one script for Facebook and LinkedIn.  Choose Install, confirm in Tampermonkey, then reopen Facebook.  Your settings and totals carry over, and this script steps aside on its own.'), a, x);
    document.body.appendChild(b);
  }, 3000);
  // ---- stale-copy check: a browser can keep running the old copy after an update until the tab is closed, so compare with GitHub ----
  const checkLatest = (manual, done) => {
    if (typeof GM_xmlhttpRequest !== 'function') { if (done) done(null); return; }
    if (!manual && document.querySelector('[data-mcomponent]')) return; // only check on this script's own layout, so the other script's copy doesn't nag here
    const VER = 53, KEY = 'fbc-latest-fb-cleaner-desktop.user.js';
    const tell = latest => {
      if (!(latest > VER) || document.querySelector('.fbc-stale')) return;
      try { if (!manual && localStorage.getItem(KEY + '-dismissed') === String(latest)) return; } catch (e) {}
      const b = document.createElement('div');
      b.className = 'fbc-stale';
      b.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;z-index:10001;max-width:560px;margin:0 auto;padding:12px 14px;border-radius:10px;background:#242526;color:#e4e6eb;font:14px/1.4 system-ui,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.6);display:flex;gap:12px;align-items:center';
      // Update opens the script itself, which Tampermonkey turns into its update page
      b.innerHTML = '<div style="flex:1"></div><a target="_blank" rel="noopener" style="flex:none;padding:6px 12px;border-radius:6px;background:#e0245e;color:#fff;font-weight:600;text-decoration:none">Update</a><span role="button" title="Dismiss" style="flex:none;cursor:pointer;color:#b0b3b8;font-size:18px;padding:0 4px">✕</span>';
      b.children[1].href = 'https://raw.githubusercontent.com/therealgulltop/fb-cleaner/main/fb-cleaner-desktop.user.js?v=' + latest;
      b.firstChild.textContent = 'FB Cleaner (Desktop) v' + latest + ' is out (this tab runs v' + VER + ').  Click Update, confirm in Tampermonkey, then close this tab and reopen Facebook.';
      b.lastChild.addEventListener('click', () => { b.remove(); try { localStorage.setItem(KEY + '-dismissed', String(latest)); } catch (e) {} });
      document.body.appendChild(b);
    };
    let c = null;
    try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!manual && c && Date.now() - c.at < 5 * 60000) return tell(c.v);
    GM_xmlhttpRequest({ method: 'GET', url: 'https://raw.githubusercontent.com/therealgulltop/fb-cleaner/main/fb-cleaner-desktop.user.js' + (manual ? '?_=' + Date.now() : ''), onload: r => {
      const m = /@version\s+(\d+)/.exec(r.responseText || ''); if (!m) { if (done) done(null); return; }
      try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), v: +m[1] })); } catch (e) {}
      tell(+m[1]);
      if (done) done(+m[1], VER);
    }, onerror: () => { if (done) done(null); } });
  };
  // once shortly after loading, then every 10 minutes, since the update usually lands while the tab is already open
  setTimeout(checkLatest, 5000);
  setInterval(checkLatest, 10 * 60000);
  // ---- wrong-script check: warn once if this page's layout needs the other FB Cleaner script and it isn't installed ----
  const mismatch = (want, file) => {
    const k = 'fbc-mismatch-' + want;
    try { if (localStorage.getItem(k)) return; } catch (e) {}
    if (document.querySelector('.fbc-mismatch')) return;
    const b = document.createElement('div');
    b.className = 'fbc-mismatch';
    b.style.cssText = 'position:fixed;left:12px;right:12px;top:12px;z-index:10001;max-width:560px;margin:0 auto;padding:12px 14px;border-radius:10px;background:#242526;color:#e4e6eb;font:14px/1.4 system-ui,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.6);display:flex;gap:12px;align-items:center';
    b.innerHTML = '<div style="flex:1"></div><a target="_blank" rel="noopener" style="flex:none;background:#0866ff;color:#fff;border-radius:6px;padding:8px 12px;font-weight:600;text-decoration:none">Install</a><span role="button" title="Dismiss" style="flex:none;cursor:pointer;color:#b0b3b8;font-size:18px;padding:0 4px">✕</span>';
    b.firstChild.textContent = 'FB Cleaner: this is Facebook’s ' + (want === 'Mobile' ? 'phone' : 'computer') + ' layout, but only FB Cleaner (' + (want === 'Mobile' ? 'Desktop' : 'Mobile') + ') is installed here.  Install FB Cleaner (' + want + ') to clean this page.';
    b.children[1].href = 'https://raw.githubusercontent.com/therealgulltop/fb-cleaner/main/' + file;
    b.lastChild.addEventListener('click', () => { b.remove(); try { localStorage.setItem(k, '1'); } catch (e) {} });
    document.body.appendChild(b);
  };
  // this is the phone layout and the mobile script isn't running
  [4000, 10000].forEach(ms => setTimeout(() => {
    if (document.querySelector('[data-mcomponent]') && !document.documentElement.dataset.fbmcRunning) mismatch('Mobile', 'fb-cleaner-mobile.user.js');
  }, ms));

  // ---- settings (same names and storage as the mobile script) ----
  const DEFAULTS = { friends: true, sidebar: true, widen: true, follow: true, join: true, reels: true, stories: true, slimnav: true, suggestions: true, errors: true, plain: true, share: true, debug: false };
  const load = () => { try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem('fbmc-settings') || '{}')); } catch (e) { return Object.assign({}, DEFAULTS); } };
  const save = () => { try { localStorage.setItem('fbmc-settings', JSON.stringify(opt)); } catch (e) {} };
  const opt = load();
  // ---- open the Friends feed instead of the main feed when you arrive at Facebook's home page ----
  // Only on arrival from outside Facebook (typed address, bookmark, new tab, link from another site), so clicking
  // Home inside Facebook still gets you the main feed.  Skipped if we already did it in the last 10 seconds, so a
  // site that drops the filter can't cause a reload loop.
  const fromFacebook = /^https:\/\/([a-z0-9-]+\.)*facebook\.com\//.test(document.referrer);
  if (opt.friends && !fromFacebook && location.pathname === '/' && !/[?&](filter|sk)=/.test(location.search)) {
    let last = 0;
    try { last = +sessionStorage.getItem('fbc-friends-at') || 0; sessionStorage.setItem('fbc-friends-at', Date.now()); } catch (e) {}
    if (Date.now() - last > 10000) { location.replace('/?filter=friends&sk=h_chr'); return; }
  }

  const AD = /(^|\s)(Ad|Sponsored)(\s|·|$)/, SUGG = /·\s*(Follow|Join|Add friend)\s*$/, suggKind = m => m[1] === 'Join' ? 'join' : 'follow'; // "Add friend" counts as a suggestion like Follow
  const SUGG_BLOCK = /^(Your group suggestions|Suggested for you|People you may know|Suggested groups|Groups you might like|Pages you may like|Suggested pages)\b/i;
  const REELS = /^(Reels|Reels and short videos)$/i, STORIES = /^Stories$/i;
  const kept = new Set(), posts = new Set(), ads = new Set(), sugg = new Set();
  let reels = 0, blocks = 0, plained = 0; // plained: backgrounds removed
  const shown = el => { const s = getComputedStyle(el); return s.visibility !== 'hidden' && +s.opacity > 0 && parseFloat(s.fontSize) > 1 && s.color !== 'rgba(0, 0, 0, 0)'; };
  const textLines = (root, sep = '') => {
    const box = root.getBoundingClientRect(), bits = [];
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      if (!n.data.trim() || !shown(n.parentElement)) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const rc = [...r.getClientRects()].find(q => q.width > 1 && q.height > 1 && q.right > box.left && q.left < box.right && q.bottom > box.top && q.top < box.bottom);
      if (rc) bits.push({ t: n.data, x: rc.left, y: rc.top + rc.height / 2 });
    }
    // FB also draws labels as <svg><use href="#id"> pointing at a hidden <text>
    root.querySelectorAll('svg > use').forEach(u => {
      const s = u.parentElement, rc = s.getBoundingClientRect();
      if (rc.width <= 1 || rc.height <= 1 || !shown(s)) return;
      // follow the <use> chain to the end, however deep (FB nests them several levels)
      let el = u;
      const seen = new Set();
      while (el && el.querySelector) {
        const v = el.tagName === 'use' ? el : el.querySelector('use');
        if (!v) break;
        const nx = document.getElementById((v.getAttribute('href') || v.getAttribute('xlink:href') || '').slice(1));
        if (!nx || seen.has(nx)) { el = null; break; }
        seen.add(nx); el = nx;
      }
      if (el && el.textContent.trim()) bits.push({ t: el.textContent, x: rc.left, y: rc.top + rc.height / 2 });
    });
    // group into lines by vertical center, then read each line left to right
    bits.sort((a, b) => a.y - b.y);
    let line = 0, top = -1e9;
    bits.forEach(b => { if (b.y - top > 8) { line++; top = b.y; } b.l = line; });
    bits.sort((a, b) => a.l - b.l || a.x - b.x);
    const out = [];
    bits.forEach(b => { out[b.l - 1] = (out[b.l - 1] === undefined ? '' : out[b.l - 1] + sep) + b.t; });
    return out.filter(l => l !== undefined);
  };
  const visibleText = root => textLines(root).join('\n');
  const name = x => x.getAttribute('aria-label').replace(/^Hide post by /, '');
  const key = x => { const s = x.closest('[data-virtualized]'), m = s && s.querySelector('[data-ad-preview="message"]'); return name(x) + '|' + (m ? m.textContent.slice(0, 60) : ''); };

  // ---- counter ----
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:56px;bottom:8px;min-height:36px;box-sizing:border-box;display:flex;align-items:center;z-index:9999;padding:4px 10px;border-radius:8px;background:rgba(36,37,38,.6);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,.14);color:#fff;font:12px/1.4 system-ui,sans-serif;cursor:grab;user-select:none';
  // ---- lifetime totals for this browser (the Total tab of the breakdown): this tab's new counts are added to the saved totals every few seconds ----
  const DAY = 864e5, LIFE_KEY = 'fbc-life-desktop';
  const readLife = () => { let l = null; try { l = JSON.parse(localStorage.getItem(LIFE_KEY) || 'null'); } catch (e) {} return Object.assign({ since: Date.now(), seen: 0, plain: 0 }, l, { hidden: Object.assign({ ads: 0, suggestions: 0, reels: 0 }, l && l.hidden) }); };
  let life = readLife(), lifeSent = { posts: 0, ads: 0, sugg: 0, reels: 0, plained: 0 }, lifeAt = 0;
  const saveLife = () => {
    const now = { posts: posts.size + blocks + reels, ads: ads.size, sugg: sugg.size + blocks, reels, plained }; // trays and suggestion blocks count as posts too
    if (Date.now() - lifeAt < 3000 || !Object.keys(now).some(k => now[k] !== lifeSent[k])) return;
    lifeAt = Date.now();
    life = readLife(); // another tab may have added to it
    life.seen += now.posts - lifeSent.posts; life.plain += now.plained - lifeSent.plained;
    life.hidden.ads += now.ads - lifeSent.ads; life.hidden.suggestions += now.sugg - lifeSent.sugg; life.hidden.reels += now.reels - lifeSent.reels;
    lifeSent = now;
    try { localStorage.setItem(LIFE_KEY, JSON.stringify(life)); } catch (e) {}
    shareCounts();
  };
  // ---- anonymous counts for the totals on the FB Cleaner page: about once a day, only what was added since the last report ----
  const TELE_KEY = 'fbc-tele-desktop';
  const shareCounts = () => {
    if (!opt.share || typeof GM_xmlhttpRequest !== 'function') return;
    let s = null; try { s = JSON.parse(localStorage.getItem(TELE_KEY) || 'null'); } catch (e) {}
    s = Object.assign({ at: 0, id: '', seen: 0, plain: 0 }, s, { hidden: Object.assign({}, s && s.hidden) });
    if (Date.now() - s.at < DAY) return;
    if (!s.id) s.id = [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join(''); // random, tied to nothing
    const d = { tool: 'fb-desktop', v: +document.documentElement.dataset.fbcdRunning, id: s.id, seen: Math.max(0, life.seen - s.seen), plain: Math.max(0, life.plain - s.plain), hidden: {} };
    Object.keys(life.hidden).forEach(k => { d.hidden[k] = Math.max(0, life.hidden[k] - (s.hidden[k] || 0)); });
    if (!d.seen) return;
    const snap = { seen: life.seen, plain: life.plain, hidden: Object.assign({}, life.hidden) };
    // mark it sent first so two tabs don't both report; a failure tries again in an hour
    const put = o => { try { localStorage.setItem(TELE_KEY, JSON.stringify(o)); } catch (e) {} };
    put(Object.assign({}, s, { at: Date.now() }));
    const retry = () => put(Object.assign({}, s, { at: Date.now() - DAY + 36e5 }));
    GM_xmlhttpRequest({ method: 'POST', url: 'https://blog.throbs.net/wp-json/cleaner/v1/hit', data: JSON.stringify(d), headers: { 'Content-Type': 'application/json' }, timeout: 20000, anonymous: true,
      onload: r => { if (r.status >= 200 && r.status < 300) put(Object.assign({ id: s.id, at: Date.now() }, snap)); else retry(); }, onerror: retry, ontimeout: retry });
  };
  const show = () => {
    if (!document.querySelector('[data-mcomponent]')) saveLife(); // only on this script's own layout
    if (!box.isConnected) document.body.appendChild(box);
    const S = [ads.size, sugg.size + blocks, reels], seen = posts.size + blocks + reels, n = S[0] + S[1] + S[2];
    const pct = `${seen ? Math.round(100 * n / seen) : 0}%`;
    if (box.textContent !== pct) { box.textContent = pct; place(); }
    if (stats.style.display === 'block') {
      // two tabs: this session (since the page loaded) and the total for this browser
      const h = life.hidden, L = ['Ads', 'Suggestions', 'Reels'], vals = statTab ? [h.ads, h.suggestions, h.reels] : S;
      const total = statTab ? life.seen : seen, hid = vals.reduce((a, b) => a + b, 0);
      const tab = (i, text) => `<span role="tab" data-tab="${i}" style="cursor:pointer;padding:0 1px;border-bottom:2px solid ${statTab === i ? '#e0245e' : 'transparent'};color:${statTab === i ? '#e4e6eb' : '#9a9da2'}">${text}</span>`;
      const html = `<div style="display:flex;gap:14px;margin:-2px 0 4px;line-height:1.8">${tab(0, 'This session')}${tab(1, 'Total')}</div>`
        + `<div style="display:grid;grid-template-columns:1fr auto;gap:1px 14px;font-variant-numeric:tabular-nums">${L.map((k, i) => `<span>${k}</span><span style="text-align:right">${vals[i].toLocaleString()}</span>`).join('')}</div>`
        + `<div style="display:flex;justify-content:space-between;gap:14px;border-top:1px solid #3e4042;margin-top:4px;padding-top:4px;font-variant-numeric:tabular-nums"><span>Hidden ${hid.toLocaleString()} of ${total.toLocaleString()} posts</span><span>${total ? Math.round(100 * hid / total) : 0}%</span></div>`
        + `<div style="color:#b0b3b8;font-variant-numeric:tabular-nums">Backgrounds removed ${(statTab ? life.plain : plained).toLocaleString()}</div>`
        + (statTab ? '<div style="color:#9a9da2;font-size:11px;margin-top:2px">In this browser since ' + new Date(life.since).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) + '</div>' : '');
      if (stats.dataset.v !== html) { stats.dataset.v = html; stats.innerHTML = html; }
      // above the counter, left edges lined up, kept on screen
      const b = box.getBoundingClientRect(), w = stats.offsetWidth;
      stats.style.left = Math.max(4, Math.min(b.left, innerWidth - 4 - w)) + 'px';
      stats.style.top = (b.top - stats.offsetHeight - 8 >= 4 ? b.top - stats.offsetHeight - 8 : b.bottom + 8) + 'px';
    }
  };
  // click the percentage for the breakdown (the menu is separate)
  const stats = document.createElement('div');
  stats.style.cssText = 'position:fixed;z-index:10000;display:none;box-sizing:border-box;min-width:230px;max-width:calc(100vw - 8px);padding:6px 10px;border-radius:8px;background:rgba(36,37,38,.6);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,.14);color:#fff;font:12px/1.5 system-ui,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.6)';
  let statTab = 0; // 0 = this session, 1 = total
  stats.addEventListener('click', e => { const t = e.target.closest('[data-tab]'); if (!t) return; e.stopPropagation(); statTab = +t.dataset.tab; show(); });
  const toggleStats = open => {
    if (!stats.isConnected) document.body.appendChild(stats);
    stats.style.display = (open === undefined ? stats.style.display !== 'block' : open) ? 'block' : 'none';
    show();
  };
  box.addEventListener('click', e => { e.stopPropagation(); if (moved) { moved = false; return; } if (panel.style.display === 'block') { panel.style.display = 'none'; place(); } toggleStats(); });
  // it closes on another click of the percentage, a click anywhere else, or scrolling the feed
  addEventListener('pointerdown', e => { if (stats.style.display === 'block' && !stats.contains(e.target) && !box.contains(e.target)) toggleStats(false); }, true);
  addEventListener('scroll', () => { if (stats.style.display === 'block') toggleStats(false); }, { passive: true });

  // ---- debug labels ----
  const st = document.createElement('style');
  st.textContent = '[data-adread]::before{content:attr(data-adread);display:block;padding:2px 6px;font:11px/1.3 monospace;color:#ff0;background:#600;white-space:pre-wrap}[data-fbcd-wide]{width:100%!important;max-width:none!important}';
  document.head.appendChild(st);
  const stamp = (el, msg) => { const s = opt.debug && el.closest('[data-virtualized]'); if (s && s.dataset.adread !== msg) s.dataset.adread = msg; };

  // ---- collapse / expand (for blocks Facebook gives no hide button) ----
  const palette = () => {
    const bg = [document.body, document.documentElement].map(e => getComputedStyle(e).backgroundColor).find(v => !/^rgba\(.*,\s*0\)$|transparent/.test(v));
    const m = (bg && bg.match(/\d+/g)) || [255, 255, 255];
    const dark = (+m[0] * 299 + +m[1] * 587 + +m[2] * 114) / 1000 < 128;
    return dark ? { card: '#242526', text: '#e4e6eb', sub: '#b0b3b8', button: '#3a3b3c' }
                : { card: '#ffffff', text: '#050505', sub: '#65676b', button: '#e4e6eb' };
  };
  const restore = new WeakMap();
  // compact, low-key card that stands in for a hidden post:  [x] Label · name ............ [Undo]
  const makeBar = (c, label, sub, onUndo) => {
    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;align-items:center;gap:8px;padding:4px 6px 4px 10px;background:' + c.card + ';border-radius:8px;font:13px/20px system-ui,sans-serif;color:' + c.sub;
    bar.innerHTML = '<span style="flex:none;width:12px;height:12px;border-radius:3px;text-align:center;font:bold 8px/12px system-ui,sans-serif"></span><span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span><button style="flex:none;border:0;border-radius:6px;padding:1px 7px;font:600 11px/16px system-ui,sans-serif;cursor:pointer">Undo</button>';
    const [icon, text, btn] = bar.children;
    const dim = c.card === '#242526' ? '#7c7f84' : '#8a8d91'; // same gray as the description
    icon.textContent = '✕'; icon.style.background = c.card === '#242526' ? '#4e4f52' : '#c6c9cd'; icon.style.color = c.card;
    text.textContent = label + (sub ? ' · ' + sub : '');
    text.style.cssText += ';font-size:12px;font-style:italic;color:' + dim; // dimmer than the rest of the card
    btn.style.background = c.card === '#242526' ? '#303132' : '#eef0f2'; btn.style.color = dim;
    btn.addEventListener('click', e => { e.stopPropagation(); onUndo(); });
    return bar;
  };
  const collapse = (slot, label, sub) => {
    slot.dataset.fbcd = 'hidden';
    const kids = [...slot.children].filter(k => !k.classList.contains('fbcd-bar'));
    kids.forEach(k => { k.dataset.fbcdDisp = k.style.display; k.style.display = 'none'; });
    const expand = () => {
      bar.remove();
      kids.forEach(k => { k.style.display = k.dataset.fbcdDisp || ''; delete k.dataset.fbcdDisp; });
      restore.delete(slot);
    };
    const bar = makeBar(palette(), label, sub, () => { expand(); slot.dataset.fbcd = 'shown'; });
    bar.className = 'fbcd-bar';
    restore.set(slot, expand);
    slot.prepend(bar);
  };
  // Facebook reuses feed slots as you scroll; if it dropped our card, un-hide what we hid and check the slot again
  const heal = () => {
    document.querySelectorAll('[data-fbcd-disp]').forEach(k => {
      const s = k.parentElement;
      if (s && s.querySelector(':scope > .fbcd-bar')) return;
      k.style.display = k.dataset.fbcdDisp || ''; delete k.dataset.fbcdDisp;
    });
    document.querySelectorAll('[data-fbcd="hidden"]').forEach(s => { if (!s.querySelector(':scope > .fbcd-bar')) { delete s.dataset.fbcd; restore.delete(s); } });
  };
  // blocks with no hide button: Reels tray, suggestion carousels, error tiles
  const checkBlocks = () => {
    document.querySelectorAll('[data-virtualized]:not([data-fbcd])').forEach(slot => {
      if (slot.querySelector('[aria-label^="Hide post"]') || !slot.firstElementChild) return;
      const hs = [...slot.querySelectorAll('h2,h3,h4')].map(h => h.textContent.trim());
      const first = (slot.innerText || '').trim().split('\n')[0] || '';
      let kind = '', label = '', sub = '';
      if (hs.some(h => REELS.test(h))) { kind = 'reels'; label = 'Reels hidden'; }
      // a Stories tray dropped into the feed: its "Stories" heading is a plain span next to a book icon titled Stories
      // (the tray at the top of the feed, with Create story, stays)
      else if ((hs.some(h => STORIES.test(h)) || STORIES.test(first) || [...slot.querySelectorAll('svg title, span')].some(x => !x.childElementCount && STORIES.test(bare(x)))) && !slot.querySelector('[aria-label="Create story"]')) { kind = 'stories'; label = 'Stories hidden'; }
      else if (SUGG_BLOCK.test(first) || hs.some(h => SUGG_BLOCK.test(h)) || slot.querySelector('[aria-label="Suggested for you"]')) {
        kind = 'suggestions'; label = 'Suggestions hidden';
        sub = (hs.find(h => SUGG_BLOCK.test(h)) || (SUGG_BLOCK.test(first) ? first : '') || 'Suggested for you').match(/^[^\d]*/)[0].trim();
      }
      else if (/Something went wrong/i.test(slot.innerText || '')) { kind = 'errors'; label = 'Error tile hidden'; }
      if (!kind) return;
      if (!slot.dataset.fbcdCounted) { slot.dataset.fbcdCounted = 1; if (kind === 'reels') reels++; else if (kind === 'suggestions' || kind === 'stories') blocks++; }
      slot.dataset.fbcdKind = kind;
      stamp(slot, kind.toUpperCase() + ': ' + (hs[0] || first));
      if (!opt[kind]) { slot.dataset.fbcd = 'off'; return; }
      if (kind === 'errors') { slot.dataset.fbcd = 'err'; slot.dataset.fbcdDispSelf = slot.style.display; slot.style.display = 'none'; return; }
      collapse(slot, label, sub);
    });
  };

  const OPTIONS = [['friends', 'Open the Friends feed'], ['sidebar', 'Hide Sponsored ads in the right column'], ['widen', 'Widen the feed into that space', 'sidebar'], ['slimnav', 'Fit the left menu to its items'], ['follow', 'Hide Follow suggestions'], ['join', 'Hide Join (group) suggestions'], ['suggestions', 'Hide "Suggested for you" blocks'], ['reels', 'Hide Reels tray'], ['stories', 'Hide Stories tray'], ['errors', 'Hide "Something went wrong" tiles'], ['plain', 'Remove colored backgrounds from text posts'], ['share', 'Share anonymous counts'], ['debug', 'Debug labels']];
  // ---- right column: hide its Sponsored ads; optionally drop the whole column and widen the feed into the space ----
  const OTHER_RAIL = /^(Contacts|Birthdays|Group chats|Community chats|Friend requests|Your Pages and profiles)$/;
  const bare = el => el.textContent.replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').trim(); // Facebook pads labels with invisible characters
  const rail = () => {
    const c = document.querySelector('[role="complementary"]');
    const sp = c && [...c.querySelectorAll('span,h2,h3')].find(x => bare(x) === 'Sponsored');
    let wide = false;
    if (sp) { // climb to the Sponsored section, stopping before anything that also holds Contacts, Birthdays, etc.
      let s = sp;
      while (s.parentElement && s.parentElement !== c && ![...s.parentElement.querySelectorAll('span,h2,h3')].some(x => OTHER_RAIL.test(bare(x)))) s = s.parentElement;
      s.dataset.fbcdSponsored = '1';
      wide = opt.sidebar && opt.widen;
    }
    document.querySelectorAll('[data-fbcd-sponsored]').forEach(s => { s.style.display = opt.sidebar ? 'none' : ''; });
    document.querySelectorAll('[data-fbcd-rail]').forEach(r => { if (!wide || r !== c) { r.style.display = ''; delete r.dataset.fbcdRail; } });
    const main = document.querySelector('[role="main"]');
    if (wide && main) {
      if (!main.dataset.fbcdWide) { const s0 = main.querySelector('[data-virtualized]'); feedW = s0 ? s0.getBoundingClientRect().width : 0; }
      c.dataset.fbcdRail = '1'; c.style.display = 'none';
      if (!main.dataset.fbcdWide) main.dataset.fbcdWide = '1';
      main.querySelectorAll('[data-virtualized]').forEach(slot => { for (let e = slot.parentElement; e && e !== main; e = e.parentElement) if (!e.dataset.fbcdWide) e.dataset.fbcdWide = '1'; });
    } else document.querySelectorAll('[data-fbcd-wide]').forEach(e => delete e.dataset.fbcdWide);
    media(wide && !!main);
  };
  // ---- when the feed is widened, keep photos and videos at the size they had before (bigger text from page zoom, not bigger pictures) ----
  let feedW = 0; // feed width before widening
  const outerOf = new WeakMap();
  const media = wide => {
    const main = document.querySelector('[role="main"]');
    if (!wide || !main || !feedW) {
      document.querySelectorAll('[data-fbcd-pt]').forEach(e => { e.style.paddingTop = e.dataset.fbcdPt; e.style.width = e.style.marginLeft = e.style.marginRight = ''; delete e.dataset.fbcdPt; });
      document.querySelectorAll('[data-fbcd-zoom]').forEach(e => { e.style.zoom = ''; delete e.dataset.fbcdZoom; });
      return;
    }
    main.querySelectorAll('[data-virtualized]').forEach(slot => {
      const sw = slot.getBoundingClientRect().width;
      if (sw < feedW + 8) return;
      // photos: Facebook sizes them with a padding-top percentage of the feed width; pin the box to the old width instead
      slot.querySelectorAll('[style*="padding-top"]').forEach(e => {
        const m = /^(?:calc\()?([\d.]+)%\)?$/.exec(e.style.paddingTop);
        if (!m || !e.querySelector('img,video') || e.parentElement.getBoundingClientRect().width < sw * 0.9) return; // only boxes as wide as the feed; narrower ones are sized by screen height
        e.dataset.fbcdPt = e.style.paddingTop;
        e.style.paddingTop = (parseFloat(m[1]) / 100 * feedW) + 'px';
        e.style.width = feedW + 'px'; e.style.marginLeft = e.style.marginRight = 'auto';
      });
      // full-width videos: the player gets a fixed pixel size from the feed width; scale it and its same-height wrappers back down
      slot.querySelectorAll('video').forEach(v => {
        let box = null;
        for (let e = v; e && e !== slot; e = e.parentElement) if (/px$/.test(e.style.height) && e.style.width) { box = e; break; }
        if (!box || parseFloat(box.style.width) < sw * 0.85) return; // narrow (portrait) players are capped by height, not the feed width
        let outer = outerOf.get(box);
        if (!outer || !outer.isConnected || !outer.contains(box)) {
          outer = box;
          const h = box.getBoundingClientRect().height;
          for (let e = box.parentElement; e && e !== slot; e = e.parentElement) { if (Math.abs(e.getBoundingClientRect().height - h) <= 3) outer = e; else break; }
          outerOf.set(box, outer);
        }
        const z = String(Math.round(feedW / sw * 1000) / 1000);
        if (outer.style.zoom !== z) { outer.style.zoom = z; outer.dataset.fbcdZoom = '1'; }
      });
    });
  };
  addEventListener('resize', () => { feedW = 0; document.querySelectorAll('[data-fbcd-wide]').forEach(e => delete e.dataset.fbcdWide); media(false); tick(); });


  // ---- left menu: Facebook gives it a fixed 360px; shrink it to its longest top item so the feed gets the room ----
  const fitNav = () => {
    const nav = [...document.querySelectorAll('[role="navigation"]')].find(n => n.getBoundingClientRect().left < 50 && n.getBoundingClientRect().height > 200);
    if (!nav) return;
    const undo = () => { [nav, ...nav.querySelectorAll('[data-fbcd-navfix]')].forEach(e => { e.style.flex = e.style.width = e.style.maxWidth = e.style.minWidth = ''; delete e.dataset.fbcdNavfix; }); delete nav.dataset.fbcdNav; };
    if (!opt.slimnav) { if (nav.dataset.fbcdNav) undo(); return; }
    const L = nav.getBoundingClientRect().left;
    // Home: the main list (shortcut names below it can be long and just wrap); Feeds and other views: every link and the heading
    const ul = nav.querySelector('ul');
    const items = ul && ul.querySelector(':scope > li') ? [...ul.querySelectorAll(':scope > li')] : [...nav.querySelectorAll('a, [role="link"], h1, h2')];
    const labels = items.map(li => [...li.querySelectorAll('span'), li].find(x => !x.childElementCount && x.textContent.trim())).filter(Boolean);
    if (!labels.length) return;
    const need = Math.ceil(Math.max(...labels.map(x => { const r = document.createRange(); r.selectNodeContents(x); return r.getBoundingClientRect().right - L; }))) + 24;
    if (need < 100 || need > 360) return;
    if (nav.dataset.fbcdNav === String(need)) return;
    undo();
    nav.style.flex = '0 0 ' + need + 'px'; nav.style.width = nav.style.maxWidth = nav.style.minWidth = need + 'px'; nav.dataset.fbcdNav = need;
    // some views hold the menu in a fixed-position box with its own 360px width
    [...nav.querySelectorAll('div')].filter(d => getComputedStyle(d).position === 'fixed').forEach(d => { d.style.width = d.style.maxWidth = need + 'px'; d.dataset.fbcdNavfix = '1'; });
  };

  // ---- text posts on a colored/picture background: show the words as a normal post instead ----
  const plain = () => {
    document.querySelectorAll('.fbcd-plain').forEach(p => { const b = p.previousElementSibling; if (!b || !b.dataset.fbcdPlain || !opt.plain) { if (b && b.dataset.fbcdPlain) { b.style.display = ''; delete b.dataset.fbcdPlain; } p.remove(); } });
    if (!opt.plain) return;
    document.querySelectorAll('[data-virtualized] div[style*="background-image"]:not([data-fbcd-plain])').forEach(bg => {
      if (!bg.querySelector('div[style*="font-size"]')) return; // only the big-text kind, not photos
      const shownText = [...bg.children].find(k => getComputedStyle(k).position === 'absolute' && k.innerText.trim()); // FB draws the words twice; this is the visible copy
      const words = (shownText || bg).innerText.trim();
      if (!words) return;
      const p = document.createElement('div');
      p.className = 'fbcd-plain';
      p.textContent = words;
      p.style.cssText = 'color:' + palette().text + ';font:15px/1.34 system-ui,sans-serif;padding:4px 16px 12px;white-space:pre-wrap;overflow-wrap:anywhere';
      bg.dataset.fbcdPlain = '1'; bg.style.display = 'none';
      bg.after(p); plained++;
    });
  };

  // ---- settings button (the FB Cleaner logo) + panel ----
  const LOGO = '<svg viewBox="0 0 100 100" width="100%" height="100%" style="display:block"><circle cx="50" cy="50" r="42" fill="none" stroke="#e0245e" stroke-width="9"/><line x1="69" y1="31" x2="31" y2="69" stroke="#e0245e" stroke-width="9" stroke-linecap="round"/><circle cx="34" cy="36" r="8" fill="none" stroke="#8a8d91" stroke-width="6"/><circle cx="66" cy="64" r="8" fill="none" stroke="#8a8d91" stroke-width="6"/></svg>';
  const gear = document.createElement('div');
  gear.title = 'FB Cleaner settings';
  gear.innerHTML = LOGO;
  gear.style.cssText = 'position:fixed;left:12px;bottom:8px;z-index:10000;width:36px;height:36px;padding:3px;box-sizing:border-box;border-radius:50%;background:rgba(36,37,38,.6);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,.14);box-shadow:0 1px 4px rgba(0,0,0,.5);cursor:pointer;user-select:none';
  const panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;left:12px;bottom:52px;z-index:10000;padding:8px 12px;border-radius:10px;background:rgba(36,37,38,.6);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,.14);color:#e4e6eb;font:400 12px/1.6 system-ui,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.6);display:none';
  const head = document.createElement('div');
  head.style.cssText = 'display:flex;align-items:center;gap:6px;padding:0 0 6px;margin-bottom:4px;border-bottom:1px solid #3e4042;font:400 14px/1.2 system-ui,sans-serif';
  head.innerHTML = '<span style="flex:none;width:20px;height:20px">' + LOGO + '</span><a href="https://blog.throbs.net/fb-cleaner/" target="_blank" rel="noopener" title="About FB Cleaner" style="color:inherit;text-decoration:none">FB Cleaner</a><span role="button" title="Check for updates" style="font-weight:400;font-size:12px;color:#b0b3b8;margin-left:auto;cursor:pointer">Desktop v53</span>';
  const about = head.querySelector('a'); // the name links to FB Cleaner's page
  about.addEventListener('mouseenter', () => { about.style.textDecoration = 'underline'; });
  about.addEventListener('mouseleave', () => { about.style.textDecoration = 'none'; });
  panel.appendChild(head);
  // [setting, label, parent setting for an indented sub-option]
  const boxes = {};
  const syncSubs = () => OPTIONS.forEach(([k, , parent]) => { if (parent) { boxes[k].disabled = !opt[parent]; boxes[k].parentElement.style.opacity = opt[parent] ? '' : '.5'; } });
  OPTIONS.forEach(([k, text, parent]) => {
    const row = document.createElement('label');
    row.style.cssText = 'display:flex;align-items:center;gap:7px;cursor:pointer;font-weight:400;color:#e4e6eb' + (parent ? ';padding-left:20px' : ''); // Facebook styles labels dim gray
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = !!opt[k]; cb.style.cssText = 'width:13px;height:13px;margin:0;accent-color:#5d6064';
    cb.addEventListener('change', () => { opt[k] = cb.checked; save(); syncSubs(); applySettings(k); });
    row.append(cb, document.createTextNode(text));
    panel.appendChild(row);
    boxes[k] = cb;
  });
  syncSubs();
  // ---- Debug labels are for the author: the option stays hidden unless you press Ctrl+Alt+D (or tap the version number 5 times) ----
  const dev = () => { try { return localStorage.getItem('fbc-dev') === '1'; } catch (e) { return false; } };
  const syncDev = init => {
    boxes.debug.parentElement.style.display = dev() ? '' : 'none';
    if (!dev() && opt.debug) { opt.debug = false; boxes.debug.checked = false; save(); if (!init) applySettings('debug'); }
  };
  const toggleDev = () => { try { localStorage.setItem('fbc-dev', dev() ? '0' : '1'); } catch (e) {} syncDev(); };
  addEventListener('keydown', e => { if (e.ctrlKey && e.altKey && /^d$/i.test(e.key)) { e.preventDefault(); if (e.fbcDev) syncDev(); else { e.fbcDev = 1; toggleDev(); } } });
  let taps = [];
  // the version: one tap checks GitHub for a newer one now; five quick taps open the developer rows
  const verEl = head.lastElementChild, verText = verEl.textContent;
  let verBusy = false;
  verEl.addEventListener('click', e => {
    e.stopPropagation();
    const now = Date.now(); taps = taps.filter(t => now - t < 2000).concat(now); if (taps.length >= 5) { taps = []; toggleDev(); }
    if (verBusy) return; verBusy = true; verEl.textContent = 'Checking...';
    checkLatest(true, (latest, ver) => { verEl.textContent = latest === null ? 'Check failed' : latest > ver ? 'v' + latest + ' is out' : 'Up to date'; setTimeout(() => { verEl.textContent = verText; verBusy = false; }, 3000); });
  });
  syncDev(true);
  gear.addEventListener('click', e => { e.stopPropagation(); if (moved) { moved = false; return; } panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; if (panel.style.display === 'block') toggleStats(false); show(); place(); });
  // ---- drag the button and counter (together) out of the way; the spot is remembered in this browser ----
  const POS = 'fbc-pos-desktop';
  let pos = { x: 0, y: 0 }, moved = false, drag = null;
  try { pos = Object.assign(pos, JSON.parse(localStorage.getItem(POS) || '{}')); } catch (e) {}
  const place = () => {
    const at = (x, y) => `translate(${x}px,${y}px)`;
    gear.style.transform = box.style.transform = panel.style.transform = at(pos.x, pos.y);
    if (!gear.isConnected) return;
    // keep the pair on screen (a smaller window or a turned phone can push it off)
    const g = gear.getBoundingClientRect(), b = box.isConnected ? box.getBoundingClientRect() : g;
    const L = Math.min(g.left, b.left), R = Math.max(g.right, b.right), T = Math.min(g.top, b.top), B = Math.max(g.bottom, b.bottom);
    const fx = L < 4 ? 4 - L : R > innerWidth - 4 ? innerWidth - 4 - R : 0;
    const fy = T < 4 ? 4 - T : B > innerHeight - 4 ? innerHeight - 4 - B : 0;
    if (fx || fy) { pos.x += fx; pos.y += fy; gear.style.transform = box.style.transform = panel.style.transform = at(pos.x, pos.y); }
    // the menu follows; it opens below the button instead if there's no room above, and slides sideways to stay on screen
    if (panel.style.display === 'block') {
      const p = panel.getBoundingClientRect(), g2 = gear.getBoundingClientRect();
      const py = p.top < 4 ? g2.bottom + 8 - p.top : 0;
      const px = p.left < 4 ? 4 - p.left : p.right > innerWidth - 4 ? innerWidth - 4 - p.right : 0;
      if (px || py) panel.style.transform = at(pos.x + px, pos.y + py);
    }
  };
  [gear, box].forEach(el => {
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => {
      if (e.button) return;
      drag = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y }; moved = false;
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    el.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!moved && Math.hypot(dx, dy) < 6) return; // a tap, not a drag
      moved = true; e.preventDefault();
      pos.x = drag.ox + dx; pos.y = drag.oy + dy; place();
    });
    const end = () => { if (!drag) return; drag = null; if (moved) try { localStorage.setItem(POS, JSON.stringify(pos)); } catch (e) {} };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  });
  addEventListener('resize', place);
  const applySettings = k => {
    if (k === 'debug' && !opt.debug) document.querySelectorAll('[data-adread]').forEach(s => delete s.dataset.adread);
    document.querySelectorAll('[data-fbcd-kind="' + k + '"]').forEach(s => {
      if (opt[k] && s.dataset.fbcd === 'off') delete s.dataset.fbcd; // collapse on next pass
      if (!opt[k] && s.dataset.fbcd === 'hidden') { const ex = restore.get(s); if (ex) ex(); s.dataset.fbcd = 'off'; }
      if (!opt[k] && s.dataset.fbcd === 'err') { s.style.display = s.dataset.fbcdDispSelf || ''; s.dataset.fbcd = 'off'; }
    });
    // Follow/Join posts already hidden through Facebook stay hidden (use its Undo); turning these on catches new ones
    if ((k === 'follow' || k === 'join') && opt[k]) document.querySelectorAll('[data-adseen]').forEach(x => delete x.dataset.adseen);
    tick();
  };

  // ---- posts with Facebook's hide button: ads and Follow/Join suggestions ----
  const scan = () => {
    if (document.querySelector('[data-mcomponent]')) return; // mobile layout: leave it to the mobile script
    if (!gear.isConnected) { document.body.append(gear, panel); place(); }
    // only show our controls on the feed: on a post, photo or profile they'd cover Facebook's own buttons
    const onFeed = !/^\/(story\.php|permalink\.php|photo|reel|watch|video|notifications|messages|marketplace|search|profile\.php|groups\/[^/]+\/(posts|permalink)\/|[^/]+\/(posts|photos|videos)\/)/.test(location.pathname);
    [gear, panel, box].forEach(e => { e.style.visibility = onFeed ? '' : 'hidden'; });
    if (!onFeed) panel.style.display = 'none';
    heal();
    checkBlocks();
    rail();
    fitNav();
    plain();
    const now = Date.now();
    document.querySelectorAll('[aria-label^="Hide post"]:not([data-adhit])').forEach(x => {
      if (now - (+x.dataset.adseen || 0) < 1000) return; // checked <1s ago; skip to keep passes cheap
      let h = x.parentElement;
      while (h && !h.querySelector('h2,h3,h4,strong')) h = h.parentElement;
      if (!h) { stamp(x, 'NO HEADER'); return; }
      const ls = textLines(h);
      const hd = h.querySelector('h2,h3,h4,strong');
      const sub = ls.join('\n').replace(visibleText(hd), ' ');
      // same text with a space between pieces, so hidden labels glued onto "Ad"
      // (e.g. the avatar's "Online status indicator") can't hide the word
      const subSp = textLines(h, ' ').join('\n').replace(textLines(hd, ' ').join('\n'), ' ');
      const read = ls.join(' / ');
      if (!sub.includes('·')) { stamp(x, 'WAIT (no dot): ' + read); return; } // line not fully drawn yet; check again later
      const k = key(x);
      posts.add(k);
      const sm = (ls[0] || '').match(SUGG);
      // not marked done when neither: labels can render late, so recheck next pass
      if (AD.test(sub) || AD.test(subSp)) ads.add(k);
      else if (sm && opt[suggKind(sm)]) sugg.add(k);
      else { x.dataset.adseen = now; stamp(x, (sm ? 'SUGG (setting off): ' : 'POST: ') + read); return; }
      stamp(x, (ads.has(k) ? 'AD: ' : 'SUGG: ') + read);
      if (!kept.has(k)) { const s = x.closest('[data-virtualized]'); if (s) { s.dataset.fbcdWhy = ads.has(k) ? 'ad' : suggKind(sm); s.dataset.fbcdKey = k; } x.dataset.adhit = 1; x.click(); }
    });
    show();
  };

  // Remember the advertiser on hide; on Undo, leave that one post alone (other posts from the same source still get hidden)
  document.addEventListener('click', e => {
    const t = e.target.closest && e.target.closest('a,[role="button"]');
    const slot = t && t.closest('[data-virtualized]');
    if (!slot) return;
    if (/^Hide post by /.test(t.getAttribute('aria-label') || '')) slot.dataset.adhint = name(t);
    else if (/^(Undo|Unhide post)$/.test(t.textContent.trim()) && slot.dataset.fbcdKey) kept.add(slot.dataset.fbcdKey);
  }, true);
  document.addEventListener('click', e => { if (!panel.contains(e.target) && !gear.contains(e.target)) panel.style.display = 'none'; });

  let t = 0;
  const tick = () => { if (!t) t = setTimeout(() => { t = 0; scan(); }, 120); };

  // Facebook's own "Ad hidden" card is big; cover it with the same compact card (Facebook's Undo still does the undoing).
  // Follow/Join posts get a bigger "Why aren't you interested?" card instead, with "Unhide post" rather than Undo;
  // that one is covered too, and our Undo just shows Facebook's card again.  Also rescans as the feed loads.
  new MutationObserver(() => {
    document.querySelectorAll('[data-adhint]').forEach(slot => {
      const ctl = [...slot.querySelectorAll('[role="button"],[role="menuitem"],[role="link"],[tabindex]')].filter(b => !b.closest('.fbcd-bar'));
      const undo = ctl.find(b => b.textContent.trim() === 'Undo'), unhide = !undo && ctl.find(b => b.textContent.trim() === 'Unhide post');
      const mine = slot.querySelector(':scope > .fbcd-bar[data-fb]');
      if (!undo && !unhide) { if (mine) mine.remove(); delete slot.dataset.fbcdOpen; return; } // post is back
      if (slot.dataset.fbcdOpen) return; // Facebook's card was asked for
      [...slot.children].forEach(k => { if (k !== mine && !k.classList.contains('fbcd-bar') && !('fbcdDisp' in k.dataset)) { k.dataset.fbcdDisp = k.style.display; k.style.display = 'none'; } });
      if (mine) return;
      const why = slot.dataset.fbcdWhy || (/Ad hidden|won.t see this ad/i.test(slot.textContent) ? 'ad' : '');
      const bar = makeBar(palette(), { ad: 'Ad hidden', follow: 'Suggestion hidden', join: 'Group suggestion hidden' }[why] || 'Post hidden', slot.dataset.adhint, () => {
        bar.remove();
        slot.querySelectorAll(':scope > [data-fbcd-disp]').forEach(k => { k.style.display = k.dataset.fbcdDisp || ''; delete k.dataset.fbcdDisp; });
        if (undo) undo.click(); else slot.dataset.fbcdOpen = '1';
      });
      bar.className = 'fbcd-bar'; bar.dataset.fb = '1';
      slot.prepend(bar);
    });
    tick();
  }).observe(document.body, { childList: true, subtree: true });

  // also rescan on back/forward (page restored from cache), tab refocus, and every 1.5s as a backstop
  ['scroll', 'pageshow', 'popstate', 'focus'].forEach(ev => addEventListener(ev, tick, { passive: true }));
  document.addEventListener('visibilitychange', tick);
  setInterval(tick, 1500);
  tick();
  }, 400);
})();
