// Tạo trang link cá nhân cho từng thành viên đối tác: u/<mã viết thường, bỏ gạch>/index.html
//
//   cd emma-website
//   node u/gen-links.js
//
// Thêm/bớt người: sửa u/members.json rồi chạy lại lệnh trên, commit + push.
//
// Từ 27/12/2026 (founder): link cá nhân mở thẳng landing page kèm mã (/?ref=uni-…), để người giới thiệu
// giữ nguyên link cũ. Trang này chỉ còn: hình và chữ xem trước khi gửi qua Zalo / Facebook, rồi chuyển trang.
// Tên người mời, mã, link tải kèm mã và đếm lượt mở: landing/landing.js.
// iPhone đã cài app: link /u/… mở thẳng app và giữ mã (apple-app-site-association), không đi qua trang này.
const fs = require('fs');
const path = require('path');

const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'members.json'), 'utf8'));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const slugOf = (code) => code.toLowerCase().replace(/[^a-z0-9]/g, '');

function page({ code, name }) {
  const title = `${name} mời bạn trải nghiệm Emma`;
  const desc = 'Mỗi ngày vài phút, chạm tới thực tại rực rỡ nhất của bạn. Nghe 7 bài đầu miễn phí.';
  const to = `/?ref=${encodeURIComponent(code.toLowerCase())}`;
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta property="og:type" content="website" />
<meta property="og:url" content="https://emmamanifest.com/u/${slugOf(code)}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:image" content="https://emmamanifest.com/landing/og.png" />
<meta property="og:image:width" content="1024" />
<meta property="og:image:height" content="500" />
<meta name="twitter:card" content="summary_large_image" />
<script>location.replace(${JSON.stringify(to)});</script>
<noscript><meta http-equiv="refresh" content="0;url=${esc(to)}" /></noscript>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FBF7F0;font:17px/1.6 -apple-system,'Segoe UI',Roboto,sans-serif}a{color:#B85A0C}</style>
</head>
<body><a href="${esc(to)}">${esc(title)}</a></body>
</html>
`;
}

for (const m of cfg.members) {
  const dir = path.join(__dirname, slugOf(m.code));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(m));
  console.log(`u/${slugOf(m.code)}/  ->  ${m.name} (${m.code})`);
}
