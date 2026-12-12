(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // menu tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', 'false');
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.classList.remove('active');
      });
      tab.setAttribute('aria-selected', 'true');
      var target = document.getElementById(tab.getAttribute('aria-controls'));
      if (target) target.classList.add('active');
    });
  });

  var toast = document.getElementById('toast');
  var timer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('show'); }, 4200);
  }
  document.querySelectorAll('[data-demo-wa]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      showToast('موقع تجريبي: في الموقع الحقيقي يفتح هذا الزر محادثة واتساب مع المطعم.');
    });
  });

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && items.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (item) { io.observe(item); });
  } else {
    items.forEach(function (item) { item.classList.add('in'); });
  }

  // order form
  var form = document.getElementById('order-form');
  if (form) {
    var preview = document.getElementById('preview');
    var kind = form.querySelector('#o-kind');
    var addressField = form.querySelector('#o-address').closest('.field');
    function syncAddress() {
      var delivery = kind.value === 'توصيل';
      addressField.style.display = delivery ? '' : 'none';
    }
    kind.addEventListener('change', syncAddress);
    syncAddress();

    var f = {
      name: form.querySelector('#o-name'),
      phone: form.querySelector('#o-phone'),
      kind: kind,
      address: form.querySelector('#o-address'),
      items: form.querySelector('#o-items'),
      time: form.querySelector('#o-time'),
      notes: form.querySelector('#o-notes')
    };
    function setError(el, message) {
      var wrap = el.closest('.field');
      var msg = wrap.querySelector('.error-msg');
      wrap.classList.toggle('invalid', Boolean(message));
      if (msg) msg.textContent = message || '';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      if (f.name.value.trim().length < 3) { setError(f.name, 'اكتب الاسم'); ok = false; } else setError(f.name, '');
      if (f.phone.value.replace(/[^0-9]/g, '').length < 9) { setError(f.phone, 'رقم غير مكتمل'); ok = false; } else setError(f.phone, '');
      if (!f.kind.value) { setError(f.kind, 'اختر استلام أو توصيل'); ok = false; } else setError(f.kind, '');
      if (f.kind.value === 'توصيل' && f.address.value.trim().length < 6) { setError(f.address, 'اكتب العنوان بالتفصيل'); ok = false; } else setError(f.address, '');
      if (f.items.value.trim().length < 3) { setError(f.items, 'اكتب الأصناف المطلوبة'); ok = false; } else setError(f.items, '');
      if (!f.time.value) { setError(f.time, 'اختر وقت الاستلام'); ok = false; } else setError(f.time, '');
      if (!ok) {
        var bad = form.querySelector('.field.invalid input, .field.invalid select, .field.invalid textarea');
        if (bad) bad.focus();
        return;
      }
      var rows = [
        ['الاسم', f.name.value.trim()],
        ['الجوال', f.phone.value.trim()],
        ['نوع الطلب', f.kind.value],
        ['العنوان', f.kind.value === 'توصيل' ? f.address.value.trim() : 'استلام من المطعم'],
        ['الأصناف', f.items.value.trim()],
        ['الوقت', f.time.value],
        ['ملاحظات', f.notes.value.trim() || 'لا يوجد']
      ];
      preview.querySelector('dl').innerHTML = rows.map(function (r) {
        return '<dt>' + r[0] + '</dt><dd>' + r[1].replace(/</g, '&lt;') + '</dd>';
      }).join('');
      preview.classList.add('show');
      preview.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('تم تجهيز الطلب. هذا نموذج تجريبي، فالبيانات لم تُرسل إلى أي جهة.');
    });
  }
})();
