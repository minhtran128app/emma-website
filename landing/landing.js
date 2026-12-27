/* Landing: hiện nút đúng loại máy; khách từ link người giới thiệu (?ref=uni-linhle, ?ref=koc-ten) thấy lời mời + mã.
   Danh sách người giới thiệu: /u/members.json. Không dùng cookie. */
(function () {
  var d = window.emmaDem || {}, os = d.os;
  if (os === 'ios' || os === 'android') document.body.classList.add('is-' + os);
  // Thanh nút tải cuối màn hình (điện thoại): chỉ hiện khi không có nút tải nào khác đang trên màn hình.
  var dock = document.getElementById('dock');
  if (dock && 'IntersectionObserver' in window) {
    var seen = [];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = seen.indexOf(e.target);
        if (e.isIntersecting && i < 0) seen.push(e.target);
        if (!e.isIntersecting && i >= 0) seen.splice(i, 1);
      });
      dock.classList.toggle('on', !seen.length);
    });
    each('main .dl', function (x) { io.observe(x); });
  }
  // Máy nghe thử có màu của Emma; trình duyệt tắt JavaScript thì vẫn còn thanh nghe mặc định.
  var pl = document.getElementById('player');
  if (pl) {
    var au = pl.querySelector('audio'), bt = pl.querySelector('button'), tr = pl.querySelector('.track');
    var bar = tr.querySelector('i'), note = tr.querySelector('small');
    var mmss = function (t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
    au.removeAttribute('controls'); au.style.display = 'none'; bt.hidden = false; tr.hidden = false;
    bt.addEventListener('click', function () {
      if (!au.paused) { au.pause(); return; }
      var p = au.play();
      if (p && p.catch) p.catch(function () { note.textContent = 'Chưa phát được, bạn thử lại nhé'; });
    });
    au.addEventListener('play', function () { pl.classList.add('on'); bt.setAttribute('aria-label', 'Tạm dừng'); });
    au.addEventListener('pause', function () { pl.classList.remove('on'); bt.setAttribute('aria-label', 'Nghe tiếp'); });
    au.addEventListener('timeupdate', function () {
      if (!au.duration) return;
      bar.style.width = (au.currentTime / au.duration * 100) + '%';
      note.textContent = mmss(au.currentTime) + ' / ' + mmss(au.duration);
    });
  }
  var key = function (s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
  var ref = key(d.ref);
  // Mã của ai cũng được (UNI-… của UniSoul, KOC-… của Emma), miễn có tên trong members.json; nguồn khác (threads, …) thì thôi.
  if (!ref || ref === 'khongro') return;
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
