(function () {
  var cfg = window.PMS_CONFIG || {};

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Current page in the menu
  var page = (document.querySelector('main') || {}).dataset ? document.querySelector('main').dataset.page : '';
  document.querySelectorAll('.nav a[data-page="' + page + '"]').forEach(function (a) {
    a.setAttribute('aria-current', 'page');
  });

  // Pages and sections that wait for an announcement
  var features = cfg.features || {};
  document.querySelectorAll('[data-feature]').forEach(function (el) {
    if (!features[el.dataset.feature]) el.hidden = true;
  });
  document.querySelectorAll('[data-feature-off]').forEach(function (el) {
    if (features[el.dataset.featureOff]) el.hidden = true;
  });
  document.querySelectorAll('[data-link]').forEach(function (a) {
    var url = (cfg.links || {})[a.dataset.link];
    if (url) a.href = url; else { a.removeAttribute('href'); a.removeAttribute('target'); }
  });

  // Judges, bands and press from config
  function cards(id, items, render) {
    var box = document.getElementById(id);
    if (!box || !items || !items.length) return;
    box.innerHTML = items.map(render).join('');
  }
  function h(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function person(p) {
    return '<a class="logo-card" ' + (p.link ? 'href="' + h(p.link) + '" target="_blank" rel="noopener"' : '') + '>' +
      (p.photo ? '<img class="person-photo" src="' + h(p.photo) + '" alt="">' : '') +
      '<strong style="font-family:var(--display);font-weight:400;font-size:1.3rem">' + h(p.name) + '</strong>' +
      (p.hometown ? '<span class="role">' + h(p.hometown) + '</span>' : '') +
      (p.about ? '<span>' + h(p.about) + '</span>' : '') + '</a>';
  }
  cards('judge-list', cfg.judges, person);
  cards('band-list', cfg.bands, person);
  cards('press-list', cfg.press, function (p) {
    return '<a class="logo-card" href="' + h(p.url) + '" target="_blank" rel="noopener"><span class="role">' + h(p.outlet) + (p.date ? ' · ' + h(p.date) : '') + '</span><strong style="font-family:var(--display);font-weight:400;font-size:1.2rem">' + h(p.title) + '</strong></a>';
  });

  // Social links from config
  document.querySelectorAll('[data-social]').forEach(function (a) {
    var url = cfg[a.dataset.social];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    else { a.removeAttribute('href'); a.removeAttribute('target'); a.title = 'Coming soon'; }
  });

  // Band applications open and close on the dates in config.js
  var now = new Date();
  var opens = cfg.applicationsOpen ? new Date(cfg.applicationsOpen) : null;
  var closes = cfg.applicationsClose ? new Date(cfg.applicationsClose) : null;
  var appsOpen = (!opens || now >= opens) && (!closes || now <= closes);
  var forceOpen = /[?&]preview=1/.test(location.search);
  document.querySelectorAll('[data-gated="applications"]').forEach(function (form) {
    if (appsOpen || forceOpen) return;
    form.hidden = true;
    document.querySelectorAll('[data-apply-closed]').forEach(function (n) {
      n.hidden = false;
      if (closes && now > closes) n.innerHTML = 'Applications are closed. The lineup is announced on February 19.';
      else n.innerHTML = 'Applications open January 22. <a href="updates.html">Join the mailing list</a> and we\'ll tell you the day they open.';
    });
  });

  // Hide the nominator field when someone suggests themselves
  document.querySelectorAll('form[data-form="judges"]').forEach(function (form) {
    var by = form.querySelector('[data-nominator]');
    function sync() {
      var v = (form.querySelector('input[name="self"]:checked') || {}).value;
      if (by) by.hidden = v !== 'Nominated';
    }
    form.addEventListener('change', sync); sync();
  });

  // Forms: send to the Google Apps Script endpoint
  document.querySelectorAll('form.pms-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      var button = form.querySelector('button[type="submit"]');
      function show(kind, text) { status.className = 'form-status ' + kind; status.textContent = text; }

      if (!form.checkValidity()) {
        var bad = form.querySelector(':invalid');
        show('err', 'Please fill in the required fields.');
        if (bad) bad.focus();
        return;
      }
      if (!cfg.formEndpoint) {
        show('err', 'This form is not connected yet. Please email ' + (cfg.contactEmail || 'us') + ' instead.');
        return;
      }

      var data = new URLSearchParams();
      data.append('form', form.dataset.form);
      new FormData(form).forEach(function (value, key) { data.append(key, value); });
      data.append('page', location.href);

      button.disabled = true;
      fetch(cfg.formEndpoint, { method: 'POST', mode: 'no-cors', body: data })
        .then(function () {
          form.reset();
          form.dispatchEvent(new Event('change'));
          show('ok', thanks(form.dataset.form));
        })
        .catch(function () {
          show('err', 'Something went wrong sending that. Please try again, or email ' + (cfg.contactEmail || 'us') + '.');
        })
        .then(function () { button.disabled = false; });
    });
  });

  function thanks(kind) {
    return {
      bands: "Thanks, your application is in. We'll email you to confirm, and the lineup is announced on February 19.",
      sponsors: "Thanks for your interest. Someone from the Showcase will be in touch within a couple of days.",
      judges: "Thanks for the suggestion. We'll be in touch if we'd like to invite them to judge.",
      fans: "You're on the list. We'll email when the lineup is announced.",
      volunteers: "Thanks for signing up. We'll be in touch before the first show.",
      messages: "Thanks, we've got your message and will reply soon."
    }[kind] || 'Thanks, we got it.';
  }

  // Add to calendar: an all-day .ics file for each night
  document.querySelectorAll('[data-ics]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dates = btn.dataset.ics.split(',');
      var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Petaluma Music Showcase//EN', 'CALSCALE:GREGORIAN'];
      dates.forEach(function (d, i) {
        var start = d.replace(/-/g, '');
        var next = new Date(d + 'T12:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
        var end = next.toISOString().slice(0, 10).replace(/-/g, '');
        lines.push('BEGIN:VEVENT',
          'UID:' + start + '-' + i + '@petalumamusicshowcase.com',
          'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''),
          'DTSTART;VALUE=DATE:' + start, 'DTEND;VALUE=DATE:' + end,
          'SUMMARY:' + esc(btn.dataset.icsTitle), 'LOCATION:' + esc(btn.dataset.icsPlace),
          'URL:https://petalumamusicshowcase.com/', 'END:VEVENT');
      });
      lines.push('END:VCALENDAR');
      var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'petaluma-music-showcase-' + dates[0] + '.ics';
      document.body.appendChild(a); a.click(); a.remove();
    });
  });
  function esc(s) { return String(s || '').replace(/([,;\\])/g, '\\$1'); }

  // Ticket buttons appear once a link is in the config
  document.querySelectorAll('[data-ticket]').forEach(function (a) {
    var url = (cfg.tickets || {})[a.dataset.ticket];
    if (url) { a.href = url; a.hidden = false; }
  });

  // Gateway carousel
  document.querySelectorAll('[data-carousel]').forEach(function (box) {
    var slides = box.querySelectorAll('.slide'), dots = box.querySelector('.car-dots'), i = 0, timer = null;
    var paused = false, pause = box.querySelector('.car-pause');
    slides.forEach(function (s, n) {
      var d = document.createElement('button');
      d.type = 'button'; d.setAttribute('aria-label', s.querySelector('h2').textContent);
      d.addEventListener('click', function () { show(n); restart(); });
      dots.appendChild(d);
    });
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); s.querySelectorAll('a').forEach(function (a) { a.tabIndex = k === i ? 0 : -1; }); });
      dots.querySelectorAll('button').forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function restart() { clearInterval(timer); if (!paused) timer = setInterval(function () { if (!document.hidden) show(i + 1); }, 6500); }
    box.querySelector('.car-prev').addEventListener('click', function () { show(i - 1); restart(); });
    box.querySelector('.car-next').addEventListener('click', function () { show(i + 1); restart(); });
    if (pause) pause.addEventListener('click', function () {
      paused = !paused; pause.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
      pause.innerHTML = paused ? '&#9654;' : '&#10073;&#10073;'; restart();
    });
    show(0); restart();
  });

  // Sponsor levels: one egg per sponsor who has signed on
  var sponsors = cfg.sponsors || [];
  document.querySelectorAll('.tier[data-level]').forEach(function (tier) {
    var cups = tier.querySelectorAll('.tray i'), taken = sponsors.filter(function (s) { return s.level === tier.dataset.level; });
    taken.forEach(function (s, n) { if (cups[n]) { cups[n].classList.add('taken'); cups[n].title = s.name; } });
    var left = tier.querySelector('.left'), free = Math.max(cups.length - taken.length, 0);
    if (left && !tier.hasAttribute('data-open')) left.textContent = free ? free + ' available' : 'Sold out';
  });
  cards('sponsor-list', sponsors.filter(function (s) { return s.logo || s.name; }), function (s) {
    return '<a class="logo-card" ' + (s.url ? 'href="' + h(s.url) + '" target="_blank" rel="noopener"' : '') + '>' +
      (s.logo ? '<img src="' + h(s.logo) + '" alt="' + h(s.name) + '">' : '<strong style="font-family:var(--display);font-weight:400;font-size:1.3rem">' + h(s.name) + '</strong>') + '</a>';
  });

  // Bracket lines join the first and last box of each round
  function bracketLines() {
    document.querySelectorAll('.bk-col.heats, .bk-col.semis').forEach(function (col) {
      var boxes = col.querySelectorAll('.bk-box'); if (!boxes.length) return;
      var top = col.getBoundingClientRect().top, h0 = col.offsetHeight;
      var a = boxes[0].getBoundingClientRect(), b = boxes[boxes.length - 1].getBoundingClientRect();
      col.style.setProperty('--t1', (a.top - top + a.height / 2 - 1.5) + 'px');
      col.style.setProperty('--t2', (h0 - (b.top - top + b.height / 2) - 1.5) + 'px');
    });
  }
  bracketLines(); window.addEventListener('resize', bracketLines); window.addEventListener('load', bracketLines);

  // Sharing
  var shareText = 'Petaluma Music Showcase, March 8 – April 20.';
  document.querySelectorAll('[data-share]').forEach(function (btn) {
    if (!navigator.share) { btn.hidden = true; return; }
    btn.addEventListener('click', function () {
      navigator.share({ title: document.title, text: shareText, url: 'https://petalumamusicshowcase.com/' }).catch(function () {});
    });
  });
  document.querySelectorAll('[data-copy-link]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = 'https://petalumamusicshowcase.com/';
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () {
        var was = btn.textContent; btn.textContent = 'Link copied';
        setTimeout(function () { btn.textContent = was; }, 2000);
      }).catch(function () { prompt('Copy this link:', url); });
    });
  });
})();
