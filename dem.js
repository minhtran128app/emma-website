/*
 * dem.js — đếm trên trang landing Emma (Product - Chi so do luong 21-12, các dòng [GHI MỚI]).
 * Gắn vào trang chủ từ 23/12/2026. Hướng dẫn: emma-manifestation/docs/launch/do-landing.md
 *
 * Đếm (PostHog, máy chủ EU, cùng dự án với app):
 *   landing_view          mỗi lần mở trang, kèm nguồn (?ref=threads, ?ref=uni-linhle…; không có = "khong-ro")
 *   landing_download_tap  bấm nút tải: nút nào (data-dem-button), iPhone / Android / máy tính, nguồn
 *   landing_section_view  kéo tới phần đánh dấu data-dem-section (cau-chuyen, gia, hoi-dap…), mỗi phần 1 lần
 *
 * Không dùng cookie, không lưu gì trên máy khách (persistence: memory), không ghi hồ sơ người,
 * không quay màn hình, không tự bắt mọi lượt bấm. Chưa có khoá thì không làm gì cả.
 *
 * Nút tải: <a data-store="ios" data-dem-button="dau-trang">…</a> (hoặc data-store="android").
 * Script tự đặt link store kèm mã chiến dịch, giống trang /u/:
 *   iPhone:  ?pt=<providerToken>&ct=landing-<nguồn>&mt=8   (App Store Connect → Analytics → Campaigns)
 *   Android: &referrer=utm_source=landing&utm_campaign=<nguồn>  (Play Console → nguồn cài)
 */
(function () {
  'use strict';

  // Khoá dự án PostHog (loại khoá công khai, giống EXPO_PUBLIC_POSTHOG_KEY của app). Founder/Tech điền khi mở trang.
  var POSTHOG_KEY = 'phc_BFZtavZcdD6xXfXqzEUibPuqE43kNyh7aPem6aAp87mW';
  var POSTHOG_HOST = 'https://eu.i.posthog.com';
  var POSTHOG_ASSETS = 'https://eu-assets.i.posthog.com/static/array.js';

  var APP_STORE = 'https://apps.apple.com/vn/app/emma-manifest-daily/id6798245439';
  var PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.emmamanifest.app';
  var APPLE_PROVIDER_TOKEN = '129130644'; // cùng mã với u/members.json

  // ---- nguồn: ?ref=…, giữ trong phiên (sessionStorage, xoá khi đóng tab; không phải cookie) ----
  function clean(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
  }
  var ref = '';
  try {
    ref = clean(new URLSearchParams(location.search).get('ref'));
    if (ref) sessionStorage.setItem('emma_ref', ref);
    else ref = clean(sessionStorage.getItem('emma_ref'));
  } catch (e) {}
  ref = ref || 'khong-ro';

  var ua = navigator.userAgent || '';
  var os = /iPhone|iPad|iPod/.test(ua) ? 'ios' : /Android/.test(ua) ? 'android' : 'desktop';

  // ---- PostHog: tải thư viện, xếp hàng sự kiện tới khi tải xong ----
  var queue = [];
  var ready = false;
  function capture(event, props) {
    props = props || {};
    props.ref = ref;
    props.os = os;
    props.path = location.pathname;
    // Trang thử (không có trên web thật) đặt window.emmaDemLog = [] để xem sự kiện.
    if (window.emmaDemLog) window.emmaDemLog.push([event, props]);
    if (!POSTHOG_KEY) return;
    if (ready && window.posthog) window.posthog.capture(event, props);
    else queue.push([event, props]);
  }
  if (!/(^|\.)emmamanifest\.com$/.test(location.hostname) && location.search.indexOf('thu-dem') < 0) POSTHOG_KEY = '';
  if (POSTHOG_KEY) {
    var s = document.createElement('script');
    s.async = true;
    s.src = POSTHOG_ASSETS;
    s.onload = function () {
      if (!window.posthog || !window.posthog.init) return;
      window.posthog.init(POSTHOG_KEY, {
        api_host: POSTHOG_HOST,
        persistence: 'memory',
        person_profiles: 'identified_only',
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        disable_session_recording: true,
        disable_surveys: true,
        capture_performance: false,
        capture_dead_clicks: false,
        capture_heatmaps: false,
        disable_external_dependency_loading: true,
        advanced_disable_feature_flags: true,
      });
      ready = true;
      queue.splice(0).forEach(function (q) { window.posthog.capture(q[0], q[1]); });
    };
    document.head.appendChild(s);
  }

  // ---- link store kèm mã chiến dịch ----
  function storeLink(store) {
    if (store === 'ios') {
      return APP_STORE + '?pt=' + encodeURIComponent(APPLE_PROVIDER_TOKEN) +
        '&ct=' + encodeURIComponent('landing-' + ref) + '&mt=8';
    }
    return PLAY_STORE + '&referrer=' + encodeURIComponent('utm_source=landing&utm_campaign=' + ref);
  }

  function setup() {
    capture('landing_view');

    var buttons = document.querySelectorAll('a[data-store]');
    Array.prototype.forEach.call(buttons, function (a) {
      var store = a.getAttribute('data-store') === 'ios' ? 'ios' : 'android';
      a.setAttribute('href', storeLink(store));
      a.addEventListener('click', function () {
        capture('landing_download_tap', { button: a.getAttribute('data-dem-button') || 'khac', store: store });
      });
    });

    var sections = document.querySelectorAll('[data-dem-section]');
    if (!('IntersectionObserver' in window) || !sections.length) return;
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var name = en.target.getAttribute('data-dem-section');
        if (seen[name]) return;
        seen[name] = true;
        io.unobserve(en.target);
        capture('landing_section_view', { section: name });
      });
    }, { rootMargin: '-50% 0px -50% 0px' }); // tính khi phần đó chạm giữa màn hình (phần dài hơn màn hình vẫn đếm được)
    Array.prototype.forEach.call(sections, function (el) { io.observe(el); });
  }

  // Cho trang và các bài kiểm thử dùng lại (không ảnh hưởng gì khác).
  window.emmaDem = { ref: ref, os: os, storeLink: storeLink, capture: capture };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
