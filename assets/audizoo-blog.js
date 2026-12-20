/* audizoo BLOG 增強：閱讀進度條、自動目錄、分類篩選 */
(function () {
  var doc = document;

  /* ---------- 1. 閱讀進度條（文章頁） ---------- */
  var post = doc.querySelector('article.post');
  if (post) {
    var bar = doc.createElement('div');
    bar.className = 'az-progress';
    bar.setAttribute('aria-hidden', 'true');
    var fill = doc.createElement('i');
    bar.appendChild(fill);
    doc.body.appendChild(bar);

    var ticking = false;
    function update() {
      var r = post.getBoundingClientRect();
      var total = r.height - window.innerHeight * 0.6;
      var done = -r.top + window.innerHeight * 0.4;
      var p = total > 0 ? done / total : 0;
      p = Math.max(0, Math.min(1, p));
      fill.style.width = (p * 100).toFixed(2) + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();

    /* ---------- 2. 自動目錄 ---------- */
    var h2s = post.querySelectorAll('h2');
    var items = [];
    for (var i = 0; i < h2s.length; i++) {
      var t = (h2s[i].textContent || '').trim();
      if (!t || t.indexOf('常見問題') === 0 || t.indexOf('30 秒重點') === 0) continue;
      if (h2s[i].closest('.rel') || h2s[i].closest('.keypoints')) continue;
      items.push(h2s[i]);
    }
    if (items.length >= 2) {
      var nav = doc.createElement('nav');
      nav.className = 'az-toc';
      nav.setAttribute('aria-label', '本文目錄');
      var head = doc.createElement('b');
      head.textContent = '本文目錄';
      nav.appendChild(head);
      var ol = doc.createElement('ol');
      items.forEach(function (h, idx) {
        if (!h.id) h.id = 'sec-' + (idx + 1);
        var li = doc.createElement('li');
        var a = doc.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent.trim();
        li.appendChild(a);
        ol.appendChild(li);
      });
      nav.appendChild(ol);

      var anchor = post.querySelector('.lede') || post.querySelector('.meta');
      if (anchor && anchor.nextSibling) {
        post.insertBefore(nav, anchor.nextSibling);
      } else {
        post.appendChild(nav);
      }
    }
  }

  /* ---------- 3. BLOG 列表分類篩選 ---------- */
  var cardsWrap = doc.querySelector('.cards');
  if (cardsWrap && !post) {
    var cards = Array.prototype.slice.call(cardsWrap.querySelectorAll('.card'));
    if (cards.length > 3) {
      var cats = [];
      cards.forEach(function (c) {
        var el = c.querySelector('.cat');
        var name = el ? (el.textContent || '').trim() : '';
        c.setAttribute('data-cat', name);
        if (name && cats.indexOf(name) < 0) cats.push(name);
      });
      if (cats.length > 1) {
        var box = doc.createElement('div');
        box.className = 'az-filter';
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', '文章分類');

        var all = doc.createElement('button');
        all.type = 'button';
        all.setAttribute('aria-pressed', 'true');
        all.innerHTML = '全部<span class="cnt">' + cards.length + '</span>';
        box.appendChild(all);

        cats.forEach(function (name) {
          var n = cards.filter(function (c) { return c.getAttribute('data-cat') === name; }).length;
          var b = doc.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-pressed', 'false');
          b.setAttribute('data-cat', name);
          b.innerHTML = name + '<span class="cnt">' + n + '</span>';
          box.appendChild(b);
        });

        var empty = doc.createElement('p');
        empty.className = 'az-empty';
        empty.textContent = '這個分類目前沒有文章。';

        cardsWrap.parentNode.insertBefore(box, cardsWrap);
        cardsWrap.parentNode.insertBefore(empty, cardsWrap.nextSibling);

        box.addEventListener('click', function (e) {
          var btn = e.target.closest('button');
          if (!btn) return;
          var want = btn.getAttribute('data-cat') || '';
          Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
            b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
          });
          var shown = 0;
          cards.forEach(function (c) {
            var ok = !want || c.getAttribute('data-cat') === want;
            c.style.display = ok ? '' : 'none';
            if (ok) shown++;
          });
          empty.style.display = shown ? 'none' : 'block';
          if (window.history && history.replaceState) {
            var u = location.pathname + (want ? '?cat=' + encodeURIComponent(want) : '');
            try { history.replaceState(null, '', u); } catch (err) { }
          }
        });

        var m = location.search.match(/[?&]cat=([^&]+)/);
        if (m) {
          var target = decodeURIComponent(m[1]);
          var hit = box.querySelector('button[data-cat="' + target.replace(/"/g, '\\"') + '"]');
          if (hit) hit.click();
        }
      }
    }
  }

  /* ---------- 4. 文章頁外部連結自動加 target ---------- */
  if (post) {
    Array.prototype.forEach.call(post.querySelectorAll('a[href^="http"]'), function (a) {
      if (a.host !== location.host) { a.target = '_blank'; a.rel = 'noopener'; }
    });
  }
})();
