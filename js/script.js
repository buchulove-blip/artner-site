$(document).ready(function() {

	/* wow */
	new WOW().init();

	// top
	$('.go-top').click(function(e) {
		e.preventDefault();
		$('html, body').animate({scrollTop: 0}, 800,'easeInOutQuint');
		return false
	});

	//scroll btn
	$(window).load(function(){
		$(".scroll-btn").click(function(event){
			var id = $(this).attr('href');
			var offset = $(id).offset().top;

			$('html, body').animate({
				scrollTop : offset-$("#header").height()
			}, 1200, 'easeInOutCubic');

			event.preventDefault();
		});
	});
	// mobile navigation
	$(".nav-menu").html($("#gnb").html());
	$(".btn-m-menu").click(function(e){
		e.preventDefault();
		if($("html").hasClass("menu-opened")){
			$("html").removeClass("menu-opened");
		}else{			
			$("html").addClass("menu-opened"); 
		}
	});

	$(".mobile-overlay , .mobile-navigation .close").click(function(){				
		$("html").removeClass("menu-opened");
	});

	$(".mobile-navigation nav > ul > li > a").click(function(){
		t = $(this).parent('li');
		if (t.hasClass('active')) {
			t.removeClass('active');
			t.find('.submenu').slideUp('fast');
		}else {
			$(".mobile-navigation nav li").removeClass('active');
			t.addClass('active');
			if(t.find('div').hasClass('submenu')){
				$(".mobile-navigation nav .submenu").slideUp('fast');			
				t.find('.submenu').slideDown('fast');
				return false;
			}	
		}
	});
	// 텝
	$(".tab-content").hide();
	$("ul.tabs>li:first").addClass("active"); 	
	$(".tab-content:first").show();

	$("ul.tabs>li").click(function(e) {
		e.preventDefault();
		$("ul.tabs>li").removeClass("active");
		$(this).addClass("active");
		$(".tab-content").hide();		
		var activeTab = $(this).find("a").attr("href");
		$(activeTab).show();
		return false;
	});
	
	jQuery('.go-top').click(function() {
		jQuery('html, body').animate({scrollTop: '0px'}, 400);
	});



	// lnb
	if($(window).width()<=1025){
		var lnbIndex = $(".lnb li.active").index();
		var lnbSwiper = new Swiper('.lnb .swiper-container', {
			slidesPerView: 'auto',
			paginationClickable: true,
			preventClicks: false,
			initialSlide: lnbIndex
		});
		$('.lnb li a').focus(function() {
			lnbSwiper.slideTo( $(this).parent("li").index() );
		});

		var tabmenuIndex = $(".tabmenu li.active").index();
		var tabmenuSwiper = new Swiper('.tabmenu .swiper-container', {
			slidesPerView: 'auto',
			paginationClickable: true,
			preventClicks: false,
			initialSlide: tabmenuIndex
		});
		$('.tabmenu li a').focus(function() {
			tabmenuSwiper.slideTo( $(this).parent("li").index() );
		});
	};


	// nnn
	jQuery("img.rollover").mouseover(function(){
	jQuery(this).attr("src",jQuery(this).attr("src").replace(/^(.+)(\.[a-z]+)$/, "$1_on$2"));
	}).mouseout(function(){
	jQuery(this).attr("src",jQuery(this).attr("src").replace(/^(.+)_on(\.[a-z]+)$/, "$1$2"));
	});

	$('.slider-for2 .items').slick({
		  slidesToShow: 1,
		  slidesToScroll: 1,
		  arrows: false,
		  fade: true,
		  asNavFor: '.slider-nav2'
		});

		$('.slider-nav2 .items').slick({
		  slidesToShow: 3,
		  slidesToScroll: 1,
		  arrows: true,
		  dots: false,
		  focusOnSelect: true
		});


	// slider
	$('.main-visual .items').on('init', function(event, slick) {
		$(".paging").html('<span class="current">01</span>' + ' <span> / </span> 0' + slick.slideCount +'</div>')
	 }).slick({
		slidesToShow: 1,
		slidesToScroll: 1,
		arrows: true,
		speed: 800,
		fade: true, 
		dots: false,
		//appendArrows: $('.main-visual'),
		pauseOnHover: false,
		autoplay: true,
		autoplaySpeed: 2000
	}).on('afterChange', function(event, slick, currentSlide){
		var current  = currentSlide +1;
		$(".paging").html('<span class="current">0' + current +'</span>' + ' <span> / </span> 0' + slick.slideCount +'</div>')
	});

	$(".path-wrap .part>a").bind("click", function(){
		var t = $(this).parent("div");
		if(!t.hasClass("active")){
			$(".path-wrap .part").removeClass("active").find("ul").slideUp(100);
			t.addClass("active").find("ul").slideDown(200);
		}else{
			t.removeClass("active").find("ul").slideUp(100);
		}
		return false		
	});

	$('.Port-Slider .items').slick({
		variableWidth : true,
		slidesToScroll: 1,
		slidesToShow: 3,
		speed: 800,
		arrows: true,
		appendArrows: $('.main-portfolio .roll-btn'),
		dots: false,
		infinite: true,
		pauseOnHover: false,
		autoplay: false,
		autoplaySpeed: 4000,
		responsive: [
				{
				  breakpoint: 1024,
				  settings: {
					variableWidth : true,
					slidesToShow: 3,
				  }
				},
				{
				  breakpoint: 900,
				  settings: {
					slidesToShow: 2,
					slidesToScroll: 1,
					variableWidth : false
				  }
				},
				{
				  breakpoint: 640,
				  settings: {
					slidesToShow: 2,
					slidesToScroll: 1,
					variableWidth : false
				  }
				}
			]
	});


	
	$('.design .slider-for').slick({
		slidesToShow: 1,
		slidesToScroll: 1,
		autoplay: false,
		autoplaySpeed: 3000,
		arrows: true,
		dots: false,
		pauseOnHover: false,
		fade: true
	}).on('beforeChange', function(event, slick, currentSlide, nextSlide){
		$('.design .slider-nav .item').removeClass("active");
		$('.design .slider-nav .item').eq(nextSlide).addClass("active");
		//console.log(nextSlide);
	});

	$('.design .slider-nav .item').eq(0).addClass("active");
	$('.design .slider-nav .item').click(function(){
		var num = $(this).index();
		$('.design .slider-nav .item').removeClass("active");
		$(this).addClass("active");
		$('.design .slider-for').slick('slickGoTo',num);
	});

	$('.main-customer-list .items').slick({
		slidesToShow: 1,
		slidesToScroll: 1,
		autoplay: false,
		infinite: true,
		autoplaySpeed: 3000,
		arrows: false,
		dots: true,
		pauseOnHover: false
	})

			$(".facilities .nav a").click(function(){
		$(".facilities .nav ul li").removeClass("active");
		$(this).parent("li").addClass("active");
		$.ajax({
		   url: $(this).attr("href"),
		   dataType: 'html',
		   success: function(html) {
			$('#loaded').html("");
			$('#loaded').append(html);

			$('.main-customer-list .items').slick({
				slidesToShow: 1,
				slidesToScroll: 1,
				autoplay: false,
				infinite: true,
				autoplaySpeed: 3000,
				arrows: false,
				dots: true,
				pauseOnHover: false
			})
		}
	  });
	  return false;
	});
	$(".facilities .nav ul li").eq(0).find("a").trigger("click");
	

	$('.automatic .items').slick({
		slidesToShow: 1,
		slidesToScroll: 1,
		autoplay: false,
		infinite: true,
		autoplaySpeed: 3000,
		arrows: false,
		dots: true,
		fade: true
	})
	

	$('.main-foot-links .items').slick({
		slidesToShow: 6,
		slidesToScroll: 1,
		autoplay: true,
		infinite: true,
		autoplaySpeed: 2000,
		arrows: true,
		dots: false,
		fade: false,
		responsive: [
		{
		  breakpoint: 1025,
		  settings: {
			slidesToShow: 5
		  }
		},
		{
		  breakpoint: 900,
		  settings: {
			slidesToShow: 4
		  }
		},
		{
		  breakpoint: 640,
		  settings: {
			slidesToShow: 3,
			arrows: true,
			dots: false
		  }
		},
		]
	})
	

	$('.detail-list .wraps').slick({
		slidesToShow: 1,
		slidesToScroll: 1,
		autoplay: false,
		autoplaySpeed: 3000,
		prevArrow : $('.slick-prev'),  
		nextArrow : $('.slick-next'),  
		dots: false,
		pauseOnHover: false,
		fade: true
	})

	// datepicker
	$(".datepicker").datepicker({
		dateFormat: 'yy-mm-dd' //Input Display Format 변경
		,showOtherMonths: true //빈 공간에 현재월의 앞뒤월의 날짜를 표시
		,showMonthAfterYear:true //년도 먼저 나오고, 뒤에 월 표시         
		//,showOn: "both" //button:버튼을 표시하고,버튼을 눌러야만 달력 표시 ^ both:버튼을 표시하고,버튼을 누르거나 input을 클릭하면 달력 표시
		,prevText: "이전달"
		,nextText: "다음달"
		,buttonText: "날짜선택" //버튼에 마우스 갖다 댔을 때 표시되는 텍스트                
		,yearSuffix: "년" //달력의 년도 부분 뒤에 붙는 텍스트
		,monthNamesShort: ['1','2','3','4','5','6','7','8','9','10','11','12'] //달력의 월 부분 텍스트
		,monthNames: ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'] //달력의 월 부분 Tooltip 텍스트
		,dayNamesMin: ['일','월','화','수','목','금','토'] //달력의 요일 부분 텍스트
		,dayNames: ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'] //달력의 요일 부분 Tooltip 텍스트
	}); 

	$(".datepicker2").datepicker({
		dateFormat: 'yy-mm-dd' //Input Display Format 변경
		,showOtherMonths: true //빈 공간에 현재월의 앞뒤월의 날짜를 표시
		,showMonthAfterYear:true //년도 먼저 나오고, 뒤에 월 표시    
		,changeMonth: true //월 선택 표시
		,changeYear: true //년도 선택 표시
		,minDate: '-100y' // 현재날짜로부터 100년이전까지 년을 표시
		,yearRange: 'c-100:c+10' // 년도 선택 셀렉트박스를 현재 년도에서 이전, 이후로 얼마의 범위를 표시할것인가.
		,showOn: "both" //button:버튼을 표시하고,버튼을 눌러야만 달력 표시 ^ both:버튼을 표시하고,버튼을 누르거나 input을 클릭하면 달력 표시  
		,prevText: "이전달"
		,nextText: "다음달"
		,buttonText: "날짜선택" //버튼에 마우스 갖다 댔을 때 표시되는 텍스트                
		,monthNamesShort: ['1','2','3','4','5','6','7','8','9','10','11','12'] //달력의 월 부분 텍스트
		,monthNames: ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'] //달력의 월 부분 Tooltip 텍스트
		,dayNamesMin: ['일','월','화','수','목','금','토'] //달력의 요일 부분 텍스트
		,dayNames: ['일요일','월요일','화요일','수요일','목요일','금요일','토요일'] //달력의 요일 부분 Tooltip 텍스트
	}); 


	/* 메뉴 */

	$(".path-wrap .part").each(function(){
		$(this).find(".page-name").text($(this).find("li.active").text());
	});

	$("#lnb>ul>li").mouseenter(function(){
		$("#lnb .submenu>ul>li").removeClass("active");
		$("#lnb>ul>li").removeClass("active");
		$(this).addClass("active");
		$("#lnb .submenu").stop().fadeOut(200);
		$(this).find(">.submenu").stop().fadeIn(200);
	});

	$("#lnb").mouseleave(function(){			
		$("#lnb li").removeClass("active");
		$("#lnb .submenu").stop().fadeOut(200);
	});

	$("#lnb").each(function(){
		var _this = $(this);
		_this.find(".depth>ul>li").mouseenter(function(){			
			_this.find(".depth .submenu>ul>li").removeClass("active");
			_this.find(".depth>ul>li").removeClass("active");
			$(this).addClass("active");
			_this.find(".depth .submenu").stop().fadeOut(200);
			$(this).find(">.submenu").stop().fadeIn(200);
		});

		_this.find(".depth2>ul>li").mouseenter(function(){
			_this.find(".depth2 .submenu>ul>li").removeClass("active");
			_this.find(".depth2>ul>li").removeClass("active");
			$(this).addClass("active");
			_this.find(".depth2 .submenu").stop().fadeOut(200);
			$(this).find(">.submenu").stop().fadeIn(200);
		});

		_this.find(".depth3>ul>li").mouseenter(function(){
			_this.find(".depth3 .submenu>ul>li").removeClass("active");
			_this.find(".depth3>ul>li").removeClass("active");
			$(this).addClass("active");
			_this.find(".depth3 .submenu").stop().fadeOut(200);
			$(this).find(">.submenu").stop().fadeIn(200);
		});

		_this.find(".depth4>ul>li").mouseenter(function(){
			_this.find(".depth4 .submenu>ul>li").removeClass("active");
			_this.find(".depth4>ul>li").removeClass("active");
			$(this).addClass("active");
			_this.find(".depth4 .submenu").stop().fadeOut(200);
			$(this).find(">.submenu").stop().fadeIn(200);
		});
	});


	/* select */
	$(document).ready(function(){
		// custom select
		$(".custom-select").each(function(){
			var $this = $(this);
			$this.click(function(){
				if(!$this.hasClass("active")){
					$(".custom-select").removeClass("active");
					$(".select-options").slideUp(100);
					$this.addClass("active");
					$this.find(".select-options").slideDown(100);
				}else{
					$this.removeClass("active");
					$this.find(".select-options").slideUp(100);
				}			
			});
			$this.find(".select-options li").click(function(){
				var opt_value = $(this).data("value");
				$this.find(".select-options").slideUp(100);
				$this.find(".select-options li").removeClass("selected");
				$(this).addClass("selected");
				$this.find(".select-hidden option[value="+opt_value+"]").prop("selected", "selected").change();
				$this.find(".select-input").text($this.find(".select-hidden option:selected").text());
			});
			$this.find(".select-options li").mouseover(function(){
				$(this).removeClass("selected");
			});
		});

		// 문서 클릭시 셀렉트박스 닫힘
		$(document).click(function(e){
			if(!$(event.target).closest(".custom-select").length){
				$(".custom-select").removeClass("active")
				$(".custom-select .select-options").slideUp(100);
			};		
		});

		// checkbox 다중선택
		$(".checkbox-input").click(function(){
			if(!$(this).hasClass("active")){
				$(this).addClass("active");
				$(".checkbox-select").show();
			}else{
				$(this).removeClass("active");
				$(".checkbox-select").hide();
			}		
		});
		$(document).click(function(e){
			if(!$(event.target).closest(".checkbox-list-wrap").length){
				$(".checkbox-input").removeClass("active");
				$(".checkbox-select").hide();
			};		
		});
	});
	function check_num(){
		var select_obj = '';
		$("input[name=num]:checked").each(function(index){
			if(index != 0){
				select_obj += ', ';
			}
			select_obj += $(this).val();
		});
		$("#array").val(select_obj);
	}
		


	// fancybox
	$(".pop_privacy").fancybox({
		padding     : 0,
		margin      : 10,
		fitToView	: false,
		closeClick	: false,
		openEffect	: 'none',
		closeEffect	: 'none',
		type		: 'ajax',
		helpers:  {
			overlay: {
				locked: false
			}
		}
	});

	$(".pop_email").fancybox({
		padding     : 0,
		margin      : 10,
		fitToView	: false,
		closeClick	: false,
		openEffect	: 'none',
		closeEffect	: 'none',
		type		: 'ajax',
		helpers:  {
			overlay: {
				locked: false
			}
		}
	});

	jQuery("a.zoom").fancybox({
		padding     : 0,
		margin      : 20,
		openEffect	: 'none',
		closeEffect	: 'none',
		helpers:  {
			overlay: {
				locked: false
			}
		}
	});

	jQuery(".view_pop").fancybox({
		padding     : 0,
		margin      : 20,
		fitToView	: false,
		width		: 500,
		height		: 200,
		autoSize	: false,
		closeClick	: false,
		openEffect	: 'none',
		closeEffect	: 'none',
		type		: 'iframe',
		helpers:  {
			overlay: {
				locked: false
			}
		}
	});
});

// 메뉴펼침
	$(".all-menu .menu").html($("#lnbs").html());

	$(".btn-all-menu").click(function(e){			
		e.preventDefault();		
		if($("html").hasClass("all-menu-opened")){
			$("html").removeClass("all-menu-opened");
		}else{
			$("html").addClass("all-menu-opened"); 
		}
	});

	$(".all-menu .menu>ul>li").mouseenter(function(){
		$(".all-menu .menu>ul>li").removeClass("active");
		$(this).addClass("active");
	});

	$(".mobile-overlay, .all-menu .close").click(function(e){		
		e.preventDefault();		
		$("html").removeClass("all-menu-opened");
	});

	$(".all-menu .menu").mouseleave(function(){			
		$(".all-menu .menu>ul>li").removeClass("active");
		$(".all-menu .submenu").hide();
	});

	$("#lnbs>ul>li").mouseenter(function(){
		$("#lnbs .submenu>ul>li").removeClass("active");
		$("#lnbs>ul>li").removeClass("active");
		$(this).addClass("active");
		$("#lnbs .submenu").stop().fadeOut(200);
		$(this).find(">.submenu").stop().fadeIn(200);
	});

	$("#lnbs").mouseleave(function(){			
		$("#lnbs li").removeClass("active");
		$("#lnbs .submenu").stop().fadeOut(200);
	});

	$("#lnbs,.all-menu").each(function(){
		var _this = $(this);
		_this.find(".depth>ul>li").mouseenter(function(){			
			_this.find(".depth .submenu>ul>li").removeClass("active");
			_this.find(".depth>ul>li").removeClass("active");
			$(this).addClass("active");
			_this.find(".depth .submenu").stop().fadeOut(200);
			$(this).find(">.submenu").stop().fadeIn(200);
		});

		_this.find(".depth2>ul>li").mouseenter(function(){
			_this.find(".depth2 .submenu>ul>li").removeClass("active");
			_this.find(".depth2>ul>li").removeClass("active");
			$(this).addClass("active");
			_this.find(".depth2 .submenu").stop().fadeOut(200);
			$(this).find(">.submenu").stop().fadeIn(200);
		});

		_this.find(".depth3>ul>li").mouseenter(function(){
			_this.find(".depth3 .submenu>ul>li").removeClass("active");
			_this.find(".depth3>ul>li").removeClass("active");
			$(this).addClass("active");
			_this.find(".depth3 .submenu").stop().fadeOut(200);
			$(this).find(">.submenu").stop().fadeIn(200);
		});

		_this.find(".depth4>ul>li").mouseenter(function(){
			_this.find(".depth4 .submenu>ul>li").removeClass("active");
			_this.find(".depth4>ul>li").removeClass("active");
			$(this).addClass("active");
			_this.find(".depth4 .submenu").stop().fadeOut(200);
			$(this).find(">.submenu").stop().fadeIn(200);
		});
	});

	$(".nav-menu").html($("#lnbs").html());

	$(".nav-menu li").each(function(){
		if($(this).find(".submenu").length){
			$(this).addClass("has-sub")
		}
	});

	$(".btn-m-menu").click(function(e){		
		e.preventDefault();		
		if($("html").hasClass("menu-opened")){
			$("html").removeClass("menu-opened");
		}else{
			$("html").addClass("menu-opened"); 
		}
	});
	$(".mobile-overlay, .mobile-navigation .close").click(function(e){		
		e.preventDefault();		
		$("html").removeClass("menu-opened");
		$(".nav-menu li").removeClass('active');
		$(".nav-menu .submenu").hide();
	});


$(window).bind("load resize", function(){
	stageResize();
});

function stageResize(){
	winH = $(window).height(),
	docH = $(document).height(),
	headH = $("#header").outerHeight(),
	subH = $(".sub-visual").outerHeight(),
	lnbH = $(".path-wrap").outerHeight(),
	footH = $("#footer").outerHeight();

	$("#sub #container").css("min-height",winH-headH-subH-lnbH-footH);
}

