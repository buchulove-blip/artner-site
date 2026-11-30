jQuery(function(jQuery){
	jQuery.fn.gnb = function(options) {
		var opts = jQuery.extend(options);
		var gnb = jQuery(this);
		var gnbList = gnb.find('>ul>li');
		var submenu = gnb.find('.submenu');
		var submenuList = submenu.find('ul>li');

		function showMenu() {
			t = jQuery(this).parent('li');
			if (!t.hasClass('active')) {
				gnbList.removeClass('active');
				t.addClass('active');				
			}
			jQuery('#header').addClass('header-hover');
			submenu.hide();
			t.find('.submenu').slideDown('fast');
		}

		function showMenu2() {
			t = jQuery(this).parent('li');
			if (!t.hasClass('active')) {
				gnbList.removeClass('active');
				t.addClass('active');
				if(t.find('div').hasClass('submenu')){
					submenu.hide();
					t.find('.submenu').show();
					return false
				}				
			}			
		}

		function hideMenu() {
			jQuery('#header').removeClass('header-hover');
			gnbList.removeClass('active');
			submenu.slideUp('fast');
		}

		return this.each(function() {
			var isTablet = navigator.userAgent.match(/(iPhone|iPod|iPad|Android|BlackBerry|Windows Phone)/);
			if( !isTablet ){
				gnbList.find('>a').mouseover(showMenu).focus(showMenu);
			}
			
			gnb.mouseleave(hideMenu);
		});
	}
	$('#gnb').gnb();
});