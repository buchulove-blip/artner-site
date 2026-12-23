/* 아트너컨설팅 홈페이지 ↔ 관리자 서버 연결 (설계서 v2.9 §4)
 * API_BASE가 비어 있으면 아무 것도 하지 않고, 지금처럼 정적 내용으로 동작한다.
 * 서버가 응답하지 않아도 페이지는 기존 정적 내용 그대로 보인다. */
(function ($) {
  var API_BASE = "";   // 예: "https://api.artner.co.kr"  (서버 개통 후 입력)
  // 시험 운영: 네이버 서버 IP 주소(/homepage/)로 열면 같은 서버의 관리자 서버(/homepage-api)에 연결
  if (!API_BASE && /^\d+\.\d+\.\d+\.\d+$/.test(location.hostname) && location.pathname.indexOf("/homepage/") === 0) API_BASE = location.origin + "/homepage-api";
  if (!API_BASE || !window.fetch) return;

  var root = (document.querySelector('script[src$="artner-api.js"]').getAttribute("src") || "").replace(/js\/artner-api\.js$/, "");
  var get = function (path) { return fetch(API_BASE + path).then(function (r) { if (!r.ok) throw r; return r.json(); }); };
  var list = function (col, q) { return get("/api/collections/" + col + "/records?perPage=200&" + (q || "")).then(function (d) { return d.items; }); };
  var file = function (r, f) { return API_BASE + "/api/files/" + r.collectionId + "/" + r.id + "/" + encodeURIComponent(f); };
  var esc = function (v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var store = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } };
  var page = "/" + ((/(sub\/[^\/]+|[^\/]+)$/.exec(location.pathname) || [])[1] || "index.html");

  /* 1. 방문 기록 */
  (function () {
    var sid = null, isNew = false;
    try { sid = sessionStorage.getItem("artner_sid"); if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem("artner_sid", sid); isNew = true; } } catch (_) { isNew = true; }
    var ref = document.referrer && document.referrer.indexOf(location.host) === -1 ? document.referrer : "";
    fetch(API_BASE + "/api/artner/visit", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
      body: JSON.stringify({ path: page, referrer: isNew ? ref : "", session: sid || "", is_new: isNew }) }).catch(function () {});
  })();

  /* 2. 신청·문의 양식 → 서버 접수 (기존 checkForm 검증 후 form.submit() 호출을 가로챔) */
  var TYPE = { "1": "certification", "2": "training", "3": "solution", "4": "inquiry" };
  var origSubmit = HTMLFormElement.prototype.submit;
  HTMLFormElement.prototype.submit = function () {
    var f = this;
    if ((f.getAttribute("action") || "").indexOf("online_evn") === -1) return origSubmit.apply(f, arguments);
    var type = TYPE[(f.o_type || {}).value] || "inquiry";
    var clean = function (t) { return t.replace(/\*|\(생략 가능\)/g, " ").replace(/\s+/g, " ").trim(); };
    var labelOf = function (el) {
      var td = el.closest("td"), prev = td && td.previousElementSibling;
      while (prev && prev.tagName !== "TH") prev = prev.previousElementSibling;   // 같은 줄에 항목이 둘이면 바로 앞 제목
      if (prev) return clean(prev.textContent);
      var tr = el.closest("tr"), th = tr && tr.querySelector("th"); if (th) return clean(th.textContent);
      var box = el.closest("div"), tit = box && box.parentElement && box.parentElement.querySelector("[class*=tit]");
      return tit ? clean(tit.textContent) : (el.getAttribute("title") || el.name);
    };
    var data = {}, rec = { type: type, page: page, privacy_agreed: !!(f.chk && f.chk.checked) };
    var pick = function (re) { for (var k in data) if (re.test(k)) { var v = data[k]; delete data[k]; return v; } return ""; };
    var skip = { o_type: 1, p_idx: 1, re_url: 1, list_05: 1, chk: 1 };
    Array.prototype.forEach.call(f.elements, function (el) {
      if (!el.name || skip[el.name] || /^(file|button|submit|reset|hidden)$/.test(el.type)) return;
      if ((el.type === "radio" || el.type === "checkbox") && !el.checked) return;
      var v = (el.value || "").trim(); if (!v) return;
      if (el.name === "department") rec.department = v; else if (el.name === "duty") rec.position = v;
      else if (el.name === "email") rec.email = v; else if (el.name === "phone") rec.phone = v; else if (el.name === "mobile") rec.mobile = v;
      else if (el.name === "title") rec.title = v; else if (el.name === "contents") rec.content = v;
      else { var l = labelOf(el); data[l] = data[l] ? data[l] + " " + v : v; }
    });
    rec.name = pick(/성명|이름|담당자명/); rec.org = pick(/기관명|회사명|소속/);
    if (type === "inquiry") rec.program = pick(/문의분야/);
    if (!rec.program) { var t = document.querySelector(".quality-tit, .sub-title h2"); rec.program = t ? t.textContent.trim() : ""; }
    rec.data = data;
    var fd = new FormData();
    for (var k in rec) fd.append(k, typeof rec[k] === "object" ? JSON.stringify(rec[k]) : rec[k]);
    var ph = f.querySelector('input[type=file]'); if (ph && ph.files[0]) fd.append("photo", ph.files[0]);
    fetch(API_BASE + "/api/collections/applications/records", { method: "POST", body: fd })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function () { alert("신청이 정상적으로 접수되었습니다.\n확인 후 담당자가 연락드리겠습니다."); f.reset(); })
      .catch(function (e) {
        var LABEL = { name: "성명", email: "이메일", phone: "전화번호", mobile: "휴대폰", org: "기관명", title: "제목", content: "내용", photo: "사진", privacy_agreed: "개인정보 동의" };
        var d = e && e.data && Object.keys(e.data).length ? Object.keys(e.data).map(function (k) { return (LABEL[k] || k) + ": " + e.data[k].message; }).join("\n") : "";
        alert((d || (e && e.message) || "접수 중 오류가 발생했습니다.") + "\n\n문제가 계속되면 전화(070-4489-7241)로 문의해 주시기 바랍니다.");
      });
  };

  /* 3. 교육일정 달력 (sub03_01_02) */
  var origAjax = $.ajax;
  $.ajax = function (opts) {
    var url = (opts && opts.url) || "";
    if (url.indexOf("ajax_get_products") === -1) return origAjax.apply(this, arguments);
    var d = $.Deferred();
    list("schedules", "sort=start").then(function (items) {
      var ev = items.map(function (s) { var end = new Date(s.end || s.start); end.setUTCDate(end.getUTCDate() + 1);
        return { title: s.title, start: (s.start || "").slice(0, 10), end: end.toISOString().slice(0, 10), description: (s.time_text ? "[" + s.time_text + "] " : "") + (s.description || s.title) }; });
      var res = JSON.stringify(ev); opts.success && opts.success(res, "success"); d.resolve(res);
    }).catch(function () { var res = (window.ARTNER_STATIC || {}).products || "[]"; opts.success && opts.success(res, "success"); d.resolve(res); });
    return d.promise();
  };

  $(function () {
    /* 4. 기본정보: 하단 주소·전화·FAX, 방문자 수, 타사 통계 스크립트 */
    list("settings").then(function (r) {
      var s = r[0]; if (!s) return;
      $("#footer address span").each(function () {
        var t = $(this).text().trim();
        if (/^주소\s*:/.test(t)) $(this).text("주소 : " + s.footer_address);
        else if (/^TEL\s*:/.test(t)) $(this).text("TEL : " + s.tel);
        else if (/^FAX\s*:/.test(t)) $(this).text("FAX : " + s.fax);
      });
      if (s.naver_wcs) { var n = document.createElement("script"); n.src = "https://wcs.naver.net/wcslog.js"; n.onload = function () { if (!window.wcs_add) window.wcs_add = {}; window.wcs_add.wa = s.naver_wcs; window.wcs && window.wcs_do(); }; document.head.appendChild(n); }
      if (s.google_gtag) { var g = document.createElement("script"); g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(s.google_gtag); document.head.appendChild(g);
        window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag("js", new Date()); window.gtag("config", s.google_gtag); }
      if (s.ms_clarity) { (function (c, l, a, r, i) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; var t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i; l.head.appendChild(t); })(window, document, "clarity", "script", s.ms_clarity); }
    }).catch(function () {});
    get("/api/artner/counter").then(function (c) {
      var sp = $("#footer .visitant .number span");
      if (sp.length > 1) { sp.eq(0).text("Total : " + c.total.toLocaleString("ko-KR") + "  / "); sp.eq(1).text("Today : " + c.today.toLocaleString("ko-KR")); $("#footer .visitant").addClass("rn-on"); }
    }).catch(function () {});

    /* 5. 메인 배너 */
    var $items = $(".main-visual .items");
    if ($items.length) list("banners", "sort=-sort").then(function (bs) {
      if (!bs.length) return;
      var mobile = window.matchMedia("(max-width:640px)").matches;
      var html = bs.map(function (b, i) {
        var img = b.image ? file(b, mobile && b.image_m ? b.image_m : b.image) : root + b.legacy_image;
        var dots = bs.map(function (_, j) { return '<li class="' + (i === j ? "slick-active" : "") + '" role="presentation"><button></button></li>'; }).join("");
        var btn = b.button_text && b.link ? '<a href="' + esc(/^https?:/.test(b.link) ? b.link : root + b.link) + '" class="eosa-banner-btn"' + (b.new_window ? ' target="_blank"' : "") + ">" + esc(b.button_text) + "</a>" : "";
        return '<div class="item"><div class="img"><img src="' + esc(img) + '" alt=""></div><div class="caption"><div class="con-wrap"><div class="capwrap"><div class="txt-box"><h2>' +
          esc(b.caption).replace(/\n/g, "<br>") + "</h2>" + btn + '<div class="control"><ul class="slick-dots">' + dots + "</ul></div></div></div></div></div></div>";
      }).join("");
      if ($items.hasClass("slick-initialized")) $items.slick("unslick");
      $items.html(html).slick({ slidesToShow: 1, slidesToScroll: 1, arrows: true, speed: 800, fade: true, dots: false, pauseOnHover: false, autoplay: true, autoplaySpeed: 2000 });
    }).catch(function () {});

    /* 6. 팝업 */
    if (/\/index\.html$|\/$/.test(page)) list("popups").then(function (ps) {
      var now = new Date().toISOString().replace("T", " ");
      ps.filter(function (p) { return (!p.start || p.start <= now) && (!p.end || p.end >= now) && store("artner_pop_" + p.id) !== new Date().toDateString(); })
        .forEach(function (p, i) {
          var w = Math.min(p.width || 400, window.innerWidth - 24), el = document.createElement("div");
          el.className = "artner-popup";
          el.style.cssText = "position:absolute;z-index:" + (9000 + i) + ";top:" + Math.max(10, p.pos_top || 100) + "px;left:" + Math.min(Math.max(10, p.pos_left || 100), window.innerWidth - w - 12) + "px;width:" + w + "px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.3)";
          var body = p.image ? '<img src="' + esc(file(p, p.image)) + '" alt="' + esc(p.title) + '" style="display:block;width:100%">' : '<div style="padding:22px 20px;white-space:pre-wrap;line-height:1.6;font-size:15px;color:#333' + (p.height ? ";min-height:" + p.height + "px" : "") + '">' + esc(p.content) + "</div>";
          if (p.link) body = '<a href="' + esc(p.link) + '"' + (p.new_window ? ' target="_blank"' : "") + ">" + body + "</a>";
          el.innerHTML = body + '<div style="display:flex;justify-content:space-between;background:#222;color:#fff;font-size:13px;padding:7px 10px"><label style="cursor:pointer"><input type="checkbox"> 오늘 하루 보지 않기</label><button type="button" style="background:none;border:0;color:#fff;cursor:pointer">닫기 ✕</button></div>';
          el.querySelector("button").onclick = function () { if (el.querySelector("input").checked) store("artner_pop_" + p.id, new Date().toDateString()); el.remove(); };
          document.body.appendChild(el);
        });
    }).catch(function () {});

    /* 7. 안내자료·영상·유튜브 목록 */
    list("boards").then(function (bs) {
      var id = {}; bs.forEach(function (b) { id[b.board_id] = b.id; });
      return list("posts", "sort=-sort,-created&filter=" + encodeURIComponent('board="' + id.downloads + '"||board="' + id.videos + '"||board="' + id.youtube1 + '"')).then(function (ps) {
        ps.forEach(function (p) {
          if (p.board === id.downloads && p.file && p.legacy_file) {
            var fn = p.legacy_file.split("/").pop();
            $("a[href]").filter(function () { return decodeURIComponent(this.getAttribute("href")).split("/").pop() === fn; })
              .attr("href", file(p, p.file)).removeAttr("download");
          }
          if (p.board === id.videos && p.youtube && p.position) $('iframe[data-video="' + p.position + '"]').attr("src", "https://www.youtube.com/embed/" + encodeURIComponent(p.youtube) + "?controls=1&rel=0");
        });
        var yt = ps.filter(function (p) { return p.board === id.youtube1 && p.youtube; }).sort(function (a, b) { return a.sort - b.sort; });
        var $ul = $(".video-list ul").first();
        if ($ul.length && yt.length) {
          $ul.html(yt.map(function (p) { return '<li><a href="javascript:void(0);" data-yt="' + esc(p.youtube) + '">' + esc(p.title) + "</a></li>"; }).join(""));
          $ul.on("click", "a[data-yt]", function () { $("#youtube-iframe").attr("src", "https://www.youtube.com/embed/" + encodeURIComponent($(this).data("yt")) + "?controls=1&rel=0"); });
        }
      });
    }).catch(function () {});

    /* 8. EOSA.AI 수치·요금 */
    if ($(".eosa").length) list("product_info", "sort=sort").then(function (rs) {
      var st = rs.filter(function (r) { return r.key.indexOf("stat_") === 0; }), pr = rs.filter(function (r) { return r.key.indexOf("price_") === 0; });
      $(".eosa-stats li").each(function (i) { var r = st[i]; if (!r) return; var m = /^(.*?)(\+?)$/.exec(r.value); $(this).html("<b>" + esc(m[1]) + (m[2] ? "<i>+</i>" : "") + "</b><span>" + esc(r.label) + "</span>"); });
      $(".eosa-price > li").each(function (i) { var r = pr[i]; if (!r) return;
        $(this).html("<h5>" + esc(r.label) + "</h5>" + (r.value ? "<b>" + esc(r.value) + "</b>" : "") + (r.detail || "").split("\n").filter(Boolean).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("")); });
    }).catch(function () {});
  });
})(jQuery);
