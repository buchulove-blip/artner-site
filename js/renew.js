/* renew.js — 2026 리뉴얼: 헤더 스크롤 그림자, 사이트 검색, 모바일 메뉴 보강 */
(function ($) {
	var root = /\/(sub|bbs)\/[^\/]*$/.test(location.pathname) ? "../" : "";

	var PAGES = [
		["회사개요", "sub/sub01_01.html", "회사 소개 회사소개 about 아트너컨설팅 인사말 연혁 걸어온 길"],
		["사업분야", "sub/sub01_02.html", "서비스 소개 our service 서비스"],
		["주요 고객사", "sub/sub01_03.html", "our client 고객 기관"],
		["내부감사 품질평가·인증", "sub/sub02_01.html", "내부감사 품질평가 평가·인증 평가 인증 consulting 감사 품질"],
		["감사전략체계 수립", "sub/sub02_02.html", "전략 및 성과관리 체계 컨설팅 전략 성과관리 감사전략"],
		["전사리스크 관리", "sub/sub02_03.html", "컨설팅 리스크 ERM"],
		["전사 내부통제 체계 수립", "sub/sub02_07.html", "컨설팅 내부통제 체계 INTOSAI GOV 9100 감사원 내부통제 평가"],
		["중장기 내부통제 전략 수립", "sub/sub02_08.html", "컨설팅 중장기 내부통제 전략 Rolling 비전 전략과제"],
		["내부통제 품질평가·인증", "sub/sub02_04.html", "내부통제 평가·인증 평가·인증 내부통제 평가 인증"],
		["인권영향평가", "sub/sub02_05.html", "컨설팅 평가·인증 인권 ESG 공급망"],
		["교육·자격 소개", "sub/sub03_01.html", "교육·자격 교육 자격 edu certi KCIA 내부감사사 ICCP 전산감사 CAATs 내부통제 기본과정 AI 리스크 CICS CICP 내부통제사"],
		["ESG 내부통제 체계 수립", "sub/sub07_01.html", "ICSR COSO ESG 내부통제 수준 진단 지속가능성 보고 컨설팅 ESG 인증 ESG 지속가능 인증 환경 사회 지배구조"],
		["EOSA AI", "sub/sub04_03.html", "EOSA 어사 AI 인공지능 감사"],
		["Audit Software", "sub/sub04_01.html", "Solution 솔루션 디지털 감사 IDEA JCAATs 감사 소프트웨어 디지털"],
		["Data Analysis", "sub/sub05_01.html", "Solution 솔루션 디지털 감사 데이터 분석 디지털"],
		["설문조사", "sub/sub08_01.html", "아트너리서치 리서치 설문 조사 만족도"],
		["상담 문의", "sub/sub06_01.html", "문의 상담 contact 연락"],
		["오시는 길", "sub/sub06_02.html", "위치 주소 지도 찾아오는길"]
	];

	function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

	function buildSearch() {
		var $l = $('<div class="rn-search" role="dialog" aria-modal="true" aria-label="사이트 검색">' +
			'<div class="box"><form><input type="search" placeholder="찾으시는 서비스나 교육과정을 입력하세요" aria-label="검색어">' +
			'<button type="button" class="close" aria-label="닫기">&times;</button></form><ul></ul></div></div>').appendTo("body");
		var $in = $l.find("input"), $ul = $l.find("ul");
		function render(q) {
			q = $.trim(q).toLowerCase();
			var hits = PAGES.filter(function (p) { return !q || (p[0] + " " + p[2]).toLowerCase().indexOf(q) > -1; });
			$ul.html(hits.length ? hits.map(function (p) {
				return '<li><a href="' + root + p[1] + '">' + esc(p[0]) + "<small>" + esc(p[2].split(" ").slice(0, 3).join(" · ")) + "</small></a></li>";
			}).join("") : '<li class="empty">검색 결과가 없습니다.</li>');
		}
		function close() { $l.removeClass("is-open"); $(".rn-search-btn").focus(); }
		$in.on("input", function () { render(this.value); });
		$l.find("form").on("submit", function (e) { e.preventDefault(); var a = $ul.find("a").get(0); if (a) location.href = a.href; });
		$l.find(".close").on("click", close);
		$l.on("click", function (e) { if (e.target === this) close(); });
		$(document).on("keydown", function (e) { if (e.key === "Escape" && $l.hasClass("is-open")) close(); });
		$(".rn-search-btn").on("click", function () { $l.addClass("is-open"); $in.val(""); render(""); setTimeout(function () { $in.focus(); }, 30); });
	}

	$(function () {
		buildSearch();
		var $h = $("#header");
		$(window).on("scroll", function () { $h.toggleClass("is-scrolled", $(window).scrollTop() > 4); }).trigger("scroll");
		// 모바일 메뉴: 데스크톱의 '문의하기' 버튼을 메뉴 끝에 추가
		var $nav = $(".nav-menu > ul");
		if ($nav.length && !$nav.find(".rn-m-cta").length) {
			$nav.append('<li class="rn-m-cta"><a href="' + root + 'sub/sub06_01.html">문의하기</a></li>');
		}
	});
})(jQuery);
