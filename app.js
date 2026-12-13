/* سُفرة — سكربت الموقع (بدون مكتبات) */
(function () {
  'use strict';

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[Number(d)]; }); }
  function egp(n) { return '<span class="num">' + ar(n) + '</span><span class="cur">ج.م</span>'; }

  var DELIVERY_FEE = 20;
  var MIN_ORDER = 150;

  /* ---------- قائمة الموبايل ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- رسالة صغيرة ---------- */
  var toast = document.getElementById('toast');
  var timer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('show'); }, 4200);
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- مفتوح / مقفول حسب توقيت القاهرة ---------- */
  var pill = document.getElementById('status-pill');
  if (pill) {
    var cairo = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Cairo' }));
    var day = cairo.getDay();
    var mins = cairo.getHours() * 60 + cairo.getMinutes();
    var openMins = day === 5 ? 13 * 60 : 8 * 60;
    var closeMins = 23 * 60;
    var isOpen = mins >= openMins && mins < closeMins;
    pill.textContent = isOpen ? 'مفتوح الآن · آخر طلب ٤ عصرًا' : 'مقفول الآن · نفتح ' + (day === 5 ? '١ م' : '٨ ص');
    pill.classList.add(isOpen ? 'open' : 'closed');
  }

  /* ---------- فلتر أقسام المنيو ---------- */
  var catButtons = Array.prototype.slice.call(document.querySelectorAll('.cat-btn'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.menu-group'));
  function showCat(cat) {
    groups.forEach(function (g) { g.hidden = !(cat === 'all' || g.dataset.cat === cat); });
    catButtons.forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.cat === cat)); });
  }
  catButtons.forEach(function (b) { b.addEventListener('click', function () { showCat(b.dataset.cat); }); });

  /* ---------- السلة ---------- */
  var cart = {};
  var dishes = Array.prototype.slice.call(document.querySelectorAll('.dish'));

  var trayBar = document.getElementById('tray-bar');
  var trayCount = document.getElementById('tray-count');
  var trayTotal = document.getElementById('tray-total');
  var headerBadge = document.getElementById('tray-badge');
  var summaryList = document.getElementById('summary-list');
  var summaryTotal = document.getElementById('summary-total');
  var progressNote = document.getElementById('progress-note');
  var itemsField = document.getElementById('o-items');

  function totals() {
    var items = 0, subtotal = 0;
    Object.keys(cart).forEach(function (id) {
      items += cart[id].qty;
      subtotal += cart[id].qty * cart[id].price;
    });
    return { items: items, subtotal: subtotal };
  }

  function render() {
    var t = totals();

    dishes.forEach(function (dish) {
      var id = dish.dataset.id;
      var addBtn = dish.querySelector('.add-btn');
      var stepper = dish.querySelector('.stepper');
      var qtyEl = dish.querySelector('.qty');
      var inCart = cart[id] && cart[id].qty > 0;
      if (addBtn) addBtn.hidden = inCart;
      if (stepper) stepper.hidden = !inCart;
      if (qtyEl && inCart) qtyEl.textContent = ar(cart[id].qty);
    });

    if (trayBar) trayBar.dataset.empty = t.items ? 'false' : 'true';
    if (trayCount) trayCount.textContent = t.items ? ar(t.items) + ' صنف' : 'السلة فاضية';
    if (trayTotal) trayTotal.innerHTML = '<span class="money">' + egp(t.subtotal) + '</span>';
    if (headerBadge) { headerBadge.textContent = ar(t.items); headerBadge.hidden = !t.items; }

    if (summaryList) {
      summaryList.innerHTML = '';
      Object.keys(cart).forEach(function (id) {
        var li = document.createElement('li');
        var name = document.createElement('span');
        name.textContent = cart[id].name + ' × ' + ar(cart[id].qty);
        var price = document.createElement('span');
        price.innerHTML = '<span class="money">' + egp(cart[id].qty * cart[id].price) + '</span>';
        li.appendChild(name); li.appendChild(price);
        summaryList.appendChild(li);
      });
      if (!t.items) {
        var empty = document.createElement('li');
        empty.textContent = 'لسه مفيش أصناف. اختار من القائمة فوق.';
        summaryList.appendChild(empty);
      }
    }
    if (summaryTotal) summaryTotal.innerHTML = '<span class="money">' + egp(t.subtotal) + '</span>';

    if (progressNote) {
      var money = function (n) { return '<span class="money">' + egp(n) + '</span>'; };
      if (!t.items) {
        progressNote.innerHTML = 'الحد الأدنى للطلب ' + money(MIN_ORDER) + '، والتوصيل داخل المعادي ' + money(DELIVERY_FEE) + '.';
        progressNote.classList.remove('ok');
      } else if (t.subtotal < MIN_ORDER) {
        progressNote.innerHTML = 'فاضل ' + money(MIN_ORDER - t.subtotal) + ' للحد الأدنى للطلب.';
        progressNote.classList.remove('ok');
      } else {
        progressNote.innerHTML = 'طلبك وصل للحد الأدنى. التوصيل داخل المعادي ' + money(DELIVERY_FEE) + '، والإجمالي النهائي يتأكد مع المطبخ.';
        progressNote.classList.add('ok');
      }
    }

    if (itemsField && itemsField.dataset.auto !== 'off') {
      var lines = Object.keys(cart).map(function (id) { return cart[id].name + ' ×' + ar(cart[id].qty); });
      if (lines.length) itemsField.value = lines.join('، ');
    }
  }

  function add(id, name, price, delta) {
    if (!cart[id]) cart[id] = { name: name, price: price, qty: 0 };
    cart[id].qty += delta;
    if (cart[id].qty <= 0) delete cart[id];
    render();
  }

  dishes.forEach(function (dish) {
    var id = dish.dataset.id;
    var name = dish.dataset.name;
    var price = Number(dish.dataset.price);
    var addBtn = dish.querySelector('.add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        add(id, name, price, 1);
        showToast('تمت إضافة ' + name + ' للسلة.');
      });
    }
    var stepper = dish.querySelector('.stepper');
    if (stepper) {
      stepper.querySelector('.plus').addEventListener('click', function () { add(id, name, price, 1); });
      stepper.querySelector('.minus').addEventListener('click', function () { add(id, name, price, -1); });
    }
  });

  function goToOrder() {
    var order = document.getElementById('order');
    if (order) order.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  ['tray-go', 'tray-go-2'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', goToOrder);
  });

  /* زر «أضف قدر النهاردة» */
  document.querySelectorAll('[data-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.querySelector('.dish[data-id="' + btn.dataset.add + '"]');
      if (!target) return;
      add(target.dataset.id, target.dataset.name, Number(target.dataset.price), 1);
      showToast('تمت إضافة ' + target.dataset.name + ' للسلة.');
    });
  });

  /* ---------- نموذج الطلب ---------- */
  var form = document.getElementById('order-form');
  if (form) {
    var confirmBox = document.getElementById('confirm');
    var codeEl = document.getElementById('order-code');
    var confirmTotal = document.getElementById('confirm-total');
    var f = {
      name: form.querySelector('#o-name'),
      phone: form.querySelector('#o-phone'),
      kind: form.querySelector('#o-kind'),
      address: form.querySelector('#o-address'),
      time: form.querySelector('#o-time'),
      items: itemsField,
      notes: form.querySelector('#o-notes')
    };
    var addressField = f.address.closest('.field');

    function syncAddress() { addressField.style.display = f.kind.value === 'استلام' ? 'none' : ''; }
    f.kind.addEventListener('change', syncAddress);
    syncAddress();

    function setError(el, msg) {
      var wrap = el.closest('.field');
      wrap.classList.toggle('invalid', Boolean(msg));
      var m = wrap.querySelector('.error-msg');
      if (m) m.textContent = msg || '';
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    Object.keys(f).forEach(function (k) {
      if (!f[k]) return;
      f[k].addEventListener('input', function () { setError(f[k], ''); });
      f[k].addEventListener('change', function () { setError(f[k], ''); });
    });
    f.items.addEventListener('input', function () { f.items.dataset.auto = 'off'; });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var t = totals();

      if (f.name.value.trim().length < 3) { setError(f.name, 'اكتب الاسم'); ok = false; }
      if (f.phone.value.replace(/[^0-9]/g, '').length < 9) { setError(f.phone, 'رقم الموبايل غير مكتمل'); ok = false; }
      if (!f.kind.value) { setError(f.kind, 'اختر استلام أو توصيل'); ok = false; }
      if (f.kind.value === 'توصيل' && f.address.value.trim().length < 6) { setError(f.address, 'اكتب العنوان بالتفصيل'); ok = false; }
      if (f.items.value.trim().length < 3) { setError(f.items, 'اختار الأصناف من القائمة أو اكتبها'); ok = false; }
      if (!f.time.value) { setError(f.time, 'اختر وقت الاستلام'); ok = false; }
      if (t.items && t.subtotal < MIN_ORDER) {
        ok = false;
        showToast('الحد الأدنى للطلب ' + ar(MIN_ORDER) + ' ج.م. فاضل ' + ar(MIN_ORDER - t.subtotal) + ' ج.م.');
      }

      if (!ok) {
        var bad = form.querySelector('.field.invalid input, .field.invalid select, .field.invalid textarea');
        if (bad) bad.focus();
        return;
      }

      var code = 'سُف-';
      for (var i = 0; i < 4; i++) code += ar(Math.floor(Math.random() * 10));
      if (codeEl) codeEl.textContent = code;
      if (confirmTotal) {
        confirmTotal.innerHTML = t.items
          ? 'إجمالي الأصناف <span class="money">' + egp(t.subtotal) + '</span>' + (f.kind.value === 'توصيل' ? ' + توصيل <span class="money">' + egp(DELIVERY_FEE) + '</span>' : ' — استلام من المطبخ')
          : 'الطلب مكتوب يدويًا، والمطبخ يأكد السعر.';
      }
      confirmBox.classList.add('show');
      confirmBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('تم تجهيز الطلب. هذا نموذج تجريبي، فلم تُرسل البيانات إلى أي جهة.');
    });
  }

  /* ---------- ظهور تدريجي ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  render();
})();
