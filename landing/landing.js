/* Landing: hiện nút đúng loại máy; khách từ link người giới thiệu (?ref=unilinhle hoặc uni-linhle) thấy lời mời + mã.
   Danh sách người giới thiệu: /u/members.json. Không dùng cookie. */
(function () {
  var d = window.emmaDem || {}, os = d.os;
  if (os === 'ios' || os === 'android') document.body.classList.add('is-' + os);
  var key = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
  var ref = key(d.ref);
  if (ref.indexOf('uni') !== 0) return;
  fetch('/u/members.json').then(function (r) { return r.json(); }).then(function (data) {
    var m = data.members.filter(function (x) { return key(x.code) === ref; })[0];
    if (!m) return;
    // Đếm lượt mở link của người giới thiệu, giống trang /u/ (1 lần mỗi phiên, không lưu IP hay thiết bị).
    try {
      if (/(^|\.)emmamanifest\.com$/.test(location.hostname) && !sessionStorage.getItem('emma-click-' + m.code)) {
        sessionStorage.setItem('emma-click-' + m.code, '1');
        var K = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im93cWF5enNzY3F5cGVvdWxybnlkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2ODM2ODUsImV4cCI6MjA5NzI1OTY4NX0.HmFFwhFHB6g46zTIH0yZIYyw733MjlcVakrV6QlC260';
        fetch('https://owqayzsscqypeoulrnyd.supabase.co/rest/v1/rpc/record_link_click', {
          method: 'POST', keepalive: true,
          headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_code: m.code, p_platform: os === 'ios' || os === 'android' ? os : 'other' })
        }).catch(function () {});
      }
    } catch (e) {}
    var inv = document.getElementById('invite');
    inv.textContent = m.name + ' mời bạn trải nghiệm Emma'; inv.hidden = false;
    // Link tải mang mã người giới thiệu, giống trang /u/ (Android tự điền mã, iPhone dán).
    each('a[data-store=ios]', function (a) {
      a.href = 'https://apps.apple.com/vn/app/emma-manifest-daily/id6798245439?pt=' + data.appleProviderToken + '&ct=' + encodeURIComponent(m.code) + '&mt=8';
      a.addEventListener('click', function () { copy(m.code); });
    });
    each('a[data-store=android]', function (a) {
      a.href = 'https://play.google.com/store/apps/details?id=com.emmamanifest.app&referrer=' + encodeURIComponent('code=' + m.code);
    });
    each('.code', function (c) {
      c.hidden = false; c.querySelector('b').textContent = m.code;
      var b = c.querySelector('button');
      b.addEventListener('click', function () { copy(m.code); b.textContent = 'Đã chép'; });
    });
  }).catch(function () {});
  function each(q, f) { Array.prototype.forEach.call(document.querySelectorAll(q), f); }
  function copy(text) {
    // Trình duyệt trong Zalo / Facebook hay chặn clipboard: dùng cách cũ.
    var t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select(); t.setSelectionRange(0, 99);
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(t);
    try { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {}); } catch (e) {}
  }
})();
