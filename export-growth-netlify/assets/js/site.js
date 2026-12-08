/* Export Growth — shared site script. Every feature checks that its markup exists. */
(function () {
  var d = document, de = d.documentElement;
  de.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rtl = de.dir === 'rtl';
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* Opened straight from disk (double-clicked index.html): folder links such as "ar/" would show a
     folder listing, so point them at the folder's index.html. Online (Netlify) nothing changes. */
  if (location.protocol === 'file:') {
    $$('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(h)) return;   /* external, root-absolute or same-page links */
      var i = h.indexOf('#'), path = i < 0 ? h : h.slice(0, i), hash = i < 0 ? '' : h.slice(i);
      if (path === '' ) return;
      if (path === '.' || path === '..') path += '/';
      if (path.slice(-1) === '/') a.setAttribute('href', path + 'index.html' + hash);
    });
  }

  /* Header: solid background after scrolling */
  var header = $('#header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-solid', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* Mobile menu */
  var burger = $('#burger'), menu = $('#mobileMenu');
  if (burger && menu) {
    var setMenu = function (open) {
      d.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? burger.dataset.close : burger.dataset.open);
      menu.setAttribute('aria-hidden', !open);
    };
    burger.addEventListener('click', function () { setMenu(!d.body.classList.contains('menu-open')); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* Carousel arrows */
  $$('[data-target]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = d.getElementById(b.dataset.target);
      var card = t.querySelector('.card');
      var step = card ? card.getBoundingClientRect().width + 32 : 320;
      t.scrollBy({ left: step * Number(b.dataset.dir) * (rtl ? -1 : 1), behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* Hero slider (home) */
  var slides = $$('.hero-slide'), bars = $$('.hp');
  if (slides.length) {
    var current = 0, timer, DUR = 7000;
    var show = function (i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === current;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', !on);
        $$('a', s).forEach(function (a) { a.tabIndex = on ? 0 : -1; });
      });
      bars.forEach(function (b, k) {
        b.classList.remove('is-active'); b.classList.toggle('is-done', k < current);
        void b.offsetWidth;
        if (k === current) b.classList.add('is-active');
      });
      clearTimeout(timer);
      if (!reduce) timer = setTimeout(function () { show(current + 1); }, DUR);
    };
    bars.forEach(function (b) { b.addEventListener('click', function () { show(Number(b.dataset.i)); }); });
    de.style.setProperty('--dur', DUR / 1000 + 's');
    show(0);
    var v = $('#heroVideo');
    if (reduce && v) { v.removeAttribute('autoplay'); v.pause(); }
  }

  /* About tabs (home) */
  var tabs = $$('.tab'), map = $('#aboutMap');
  if (tabs.length) {
    var selectTab = function (tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        var p = d.getElementById(t.getAttribute('aria-controls'));
        p.classList.toggle('is-active', on);
        p.setAttribute('aria-hidden', !on);
      });
      if (map) { map.classList.remove('is-drawn'); void map.offsetWidth; map.classList.add('is-drawn'); }
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { selectTab(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = 0;
        if (k === 'ArrowDown') n = 1; else if (k === 'ArrowUp') n = -1;
        else if (k === 'ArrowRight') n = rtl ? -1 : 1; else if (k === 'ArrowLeft') n = rtl ? 1 : -1;
        if (!n) return; e.preventDefault();
        var nt = tabs[(i + n + tabs.length) % tabs.length]; nt.focus(); selectTab(nt);
      });
    });
  }

  /* Methodology stepper (home) */
  var stepsEl = $('#steps'), stepBtns = [], stepIdx = 0, stepTimer, stepAuto = !reduce, stepVisible = false, setStep;
  if (stepsEl) {
    stepBtns = $$('.step', stepsEl);
    var numEl = $('#stepNum'), bodyEl = $('#stepBody');
    setStep = function (i, instant) {
      stepIdx = (i + stepBtns.length) % stepBtns.length;
      stepBtns.forEach(function (b, k) {
        b.classList.toggle('is-done', k < stepIdx);
        b.classList.remove('is-active', 'auto'); void b.offsetWidth;
        if (k === stepIdx) { b.classList.add('is-active'); if (stepAuto && stepVisible) b.classList.add('auto'); }
        b.setAttribute('aria-selected', k === stepIdx);
      });
      var apply = function () {
        var b = stepBtns[stepIdx];
        numEl.textContent = pad(stepIdx + 1);
        $('#stepTitle').textContent = b.dataset.title;
        $('#stepText').textContent = b.dataset.text;
        $('#stepCount').textContent = pad(stepIdx + 1) + ' / ' + pad(stepBtns.length);
        numEl.classList.remove('is-out'); bodyEl.classList.remove('is-out');
      };
      if (instant || reduce) apply();
      else { numEl.classList.add('is-out'); bodyEl.classList.add('is-out'); setTimeout(apply, 280); }
      clearTimeout(stepTimer);
      if (stepAuto && stepVisible) stepTimer = setTimeout(function () { setStep(stepIdx + 1); }, 6000);
    };
    stepBtns.forEach(function (b, i) { b.addEventListener('click', function () { stepAuto = false; setStep(i); }); });
    $$('[data-step]').forEach(function (b) { b.addEventListener('click', function () { stepAuto = false; setStep(stepIdx + Number(b.dataset.step)); }); });
    setStep(0, true);
  }

  /* Testimonials */
  var tSlides = $$('.t-slide');
  if (tSlides.length > 1) {
    var tIdx = 0, tCount = $('#tCount');
    var setT = function (i) {
      tIdx = (i + tSlides.length) % tSlides.length;
      tSlides.forEach(function (s, k) { s.classList.toggle('is-active', k === tIdx); s.setAttribute('aria-hidden', k !== tIdx); });
      if (tCount) tCount.textContent = pad(tIdx + 1) + ' / ' + pad(tSlides.length);
    };
    $$('[data-t]').forEach(function (b) { b.addEventListener('click', function () { setT(tIdx + Number(b.dataset.t)); }); });
  }

  /* Service page tabs (with #overview / #included / #process / #faq deep links) */
  var stabs = $$('.svc-tab');
  if (stabs.length) {
    var selS = function (t, push) {
      stabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        d.getElementById(x.getAttribute('aria-controls')).classList.toggle('is-active', on);
      });
      if (push && history.replaceState) history.replaceState(null, '', '#' + t.getAttribute('aria-controls'));
    };
    stabs.forEach(function (t, i) {
      t.addEventListener('click', function () { selS(t, true); });
      t.addEventListener('keydown', function (ev) {
        var n = ev.key === 'ArrowRight' ? (rtl ? -1 : 1) : ev.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
        if (!n) return; ev.preventDefault();
        var nt = stabs[(i + n + stabs.length) % stabs.length]; nt.focus(); selS(nt, true);
      });
    });
    var h = location.hash.slice(1), ht = h && d.getElementById('tab-' + h);
    if (ht) selS(ht);
  }

  /* Forms -> Zoho CRM (Web-to-Lead).
     The visible form is checked, its [data-crm] fields are copied into the hidden Zoho form (.crm-bridge),
     and that form is posted into a hidden iframe so the visitor stays on the page. If the Zoho form has a
     "Description" field, the full request summary goes there too. The package form can also open WhatsApp. */
  var bridge = $('form.crm-bridge'), frame = $('#crmFrame');
  $$('#pkgForm, form.crm-form').forEach(function (f) {
    var mode = 'crm', err = $('.pf-error', f), done = $('.pf-done', f.parentNode), sending = false;
    var consent = $('input[name="consent"]', f), consentLbl = consent && consent.closest('.pf-consent');
    $$('[data-send]', f).forEach(function (b) { b.addEventListener('click', function () { mode = b.dataset.send; }); });
    $$('input,select,textarea', f).forEach(function (el) {
      el.addEventListener('input', function () { var x = el.closest('.pf-field'); if (x) x.classList.remove('is-invalid'); });
      el.addEventListener('change', function () {
        var s = el.closest('.pf-set'); if (s && el.name === 'services') s.classList.remove('is-invalid');
        if (el === consent && consentLbl) consentLbl.classList.remove('is-invalid');
      });
    });

    function summary(services) {
      var lines = [f.dataset.title || document.title, ''];
      if (services.length) {
        lines.push((f.dataset.servicesLabel || 'Services') + ':');
        services.forEach(function (v) { lines.push('- ' + v); });
        lines.push('');
      }
      $$('.pf-field', f).forEach(function (x) {
        var el = x.querySelector('input,select,textarea'), lab = x.querySelector('label');
        if (el && el.value.trim()) lines.push(lab.dataset.label + ': ' + el.value.trim() + (el.dataset.unit ? ' ' + el.dataset.unit : ''));
      });
      return lines.join('\n');
    }

    function setBusy(on) {
      sending = on;
      $$('[data-send]', f).forEach(function (b) {
        b.disabled = on;
        if (b.dataset.busy) {
          if (on) { b.dataset.idle = b.innerHTML; b.textContent = b.dataset.busy; }
          else if (b.dataset.idle) b.innerHTML = b.dataset.idle;
        }
      });
    }

    function showDone() {
      setBusy(false);
      if (!done) return;
      f.hidden = true; done.hidden = false;
      done.setAttribute('tabindex', '-1'); done.focus({ preventScroll: true });
      done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    }

    function toCRM(text) {
      if (!bridge) { showDone(); return; }
      $$('[data-f]', bridge).forEach(function (i) { i.value = ''; });
      $$('[data-crm]', f).forEach(function (el) {
        var t = bridge.elements[el.dataset.crm];
        if (t) t.value = el.value.trim().slice(0, el.maxLength > 0 ? el.maxLength : 32000);
      });
      if (bridge.elements['Description']) bridge.elements['Description'].value = text.slice(0, 32000);
      var finished = false, timer;
      var finish = function () {
        if (finished) return; finished = true;
        clearTimeout(timer); if (frame) frame.removeEventListener('load', finish);
        showDone();
      };
      if (frame) frame.addEventListener('load', finish);
      timer = setTimeout(finish, 8000);
      if (bridge.requestSubmit) bridge.requestSubmit(); else bridge.submit();
    }

    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (sending) return;
      var svcInputs = $$('input[name="services"]', f);
      var services = svcInputs.filter(function (i) { return i.checked; }).map(function (i) { return i.value; });
      var missing = $$('.pf-field [required]', f).filter(function (i) { return !i.value.trim(); });
      var bad = $$('.pf-field input[type="email"], .pf-field input[type="tel"]', f).filter(function (i) {
        var v = i.value.trim(); if (!v) return false;
        return i.type === 'email' ? !i.checkValidity() : (v.replace(/\D/g, '').length < 7);
      });
      $$('.pf-field', f).forEach(function (x) { x.classList.remove('is-invalid'); });
      missing.concat(bad).forEach(function (i) { i.closest('.pf-field').classList.add('is-invalid'); });
      var svcBad = svcInputs.length && !services.length;
      if (svcInputs.length) svcInputs[0].closest('.pf-set').classList.toggle('is-invalid', !!svcBad);
      var noConsent = consent && !consent.checked;
      if (consentLbl) consentLbl.classList.toggle('is-invalid', !!noConsent);
      if (missing.length || bad.length || svcBad || noConsent) {
        err.textContent = f.dataset.error; err.hidden = false;
        (svcBad ? svcInputs[0] : (missing[0] || bad[0] || consent)).focus();
        return;
      }
      err.hidden = true;
      var text = summary(services);
      if (mode === 'wa' && f.dataset.wa) window.open(f.dataset.wa + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      setBusy(true);
      toCRM(text);
    });

    if (done) $$('[data-again]', done).forEach(function (b) {
      b.addEventListener('click', function () {
        f.reset(); mode = 'crm';
        done.hidden = true; f.hidden = false;
        var first = $('input:not([type="hidden"])', f); if (first) first.focus();
      });
    });
  });

  /* Contact page: the Zoho CRM web form is embedded exactly as Zoho generated it (names, ids, action, hidden inputs
     and scripts untouched). This only adds, around it:
     - friendly in-page messages instead of Zoho's pop-up alerts (same checks as Zoho, run just before them),
     - posting into a hidden frame so the visitor stays on the site, then a thank-you panel. */
  var zcard = $('.zoho-card'), zf = zcard && $('#crmWebToEntityForm form', zcard);
  if (zf) {
    var zerr = $('.zoho-error', zcard), zdone = zcard.nextElementSibling, zframe = $('#crmFrame'), zreq = [];
    try { zreq = JSON.parse(zcard.dataset.required || '[]'); } catch (e) {}
    if (zframe) zf.setAttribute('target', zframe.name);
    var zrow = function (el) { return el.closest('.zcwf_row') || el.parentNode; };
    $$('input,textarea,select', zf).forEach(function (el) {
      el.addEventListener('input', function () { zrow(el).classList.remove('is-invalid'); });
    });
    var zEmailBad = function (v) {           /* Zoho's own email rule */
      var at = v.indexOf('@'), dot = v.lastIndexOf('.');
      return at < 1 || dot < at + 2 || dot + 2 >= v.length;
    };
    var zShowDone = function () {
      zcard.hidden = true;
      if (zdone && zdone.classList.contains('pf-done')) {
        zdone.hidden = false; zdone.setAttribute('tabindex', '-1'); zdone.focus({ preventScroll: true });
        zdone.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }
    };
    /* capture phase on the wrapper: runs before Zoho's onSubmit on the form */
    zcard.addEventListener('submit', function (ev) {
      if (ev.target !== zf) return;
      var bad = [];
      zreq.forEach(function (n) { var el = zf.elements[n]; if (el && !el.value.trim()) bad.push(el); });
      $$('[ftype=email]', zf).forEach(function (el) { var v = el.value.trim(); if (v && zEmailBad(v) && bad.indexOf(el) < 0) bad.push(el); });
      $$('.zcwf_row', zf).forEach(function (r) { r.classList.remove('is-invalid'); });
      if (bad.length) {
        ev.preventDefault(); ev.stopPropagation();
        bad.forEach(function (el) { zrow(el).classList.add('is-invalid'); });
        zerr.textContent = zcard.dataset.error; zerr.hidden = false;
        bad[0].focus();
        return;
      }
      zerr.hidden = true;
    }, true);
    /* bubble phase: runs after Zoho's onSubmit; if Zoho let the form go, wait for its reply in the hidden frame */
    zcard.addEventListener('submit', function (ev) {
      if (ev.target !== zf || ev.defaultPrevented || !zframe) return;
      var finished = false, timer;
      var finish = function () { if (finished) return; finished = true; clearTimeout(timer); zframe.removeEventListener('load', finish); zShowDone(); };
      zframe.addEventListener('load', finish);
      timer = setTimeout(finish, 8000);
    });
    if (zdone) $$('[data-again]', zdone).forEach(function (b) {
      b.addEventListener('click', function () {
        HTMLFormElement.prototype.reset.call(zf);   /* Zoho's reset button is named "reset", which hides zf.reset */
        $$('[disabled]', zf).forEach(function (x) { x.removeAttribute('disabled'); });
        zdone.hidden = true; zcard.hidden = false;
        var first = $('.zcwf_row input', zf); if (first) first.focus();
      });
    });
  }

  /* Reveal on scroll, map drawing and stepper autoplay */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
    if (map) new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) map.classList.add('is-drawn'); });
    }, { threshold: .3 }).observe(map);
    if (stepsEl) new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        stepVisible = e.isIntersecting;
        if (stepVisible && stepAuto) setStep(stepIdx, true);
        else { clearTimeout(stepTimer); stepBtns.forEach(function (b) { b.classList.remove('auto'); }); }
      });
    }, { threshold: .35 }).observe(stepsEl.closest('section'));
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
    if (map) map.classList.add('is-drawn');
  }
})();
