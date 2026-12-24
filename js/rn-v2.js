/* rn-v2: 모바일에서 번호 카드 접기/펼치기 */
(function(){
	function init(){
		var mq = window.matchMedia('(max-width:640px)');
		document.querySelectorAll('.rn-cards > li').forEach(function(li){
			li.addEventListener('click', function(e){
				if(!mq.matches || e.target.closest('a')) return;
				li.classList.toggle('open');
				li.setAttribute('aria-expanded', li.classList.contains('open'));
			});
		});
	}
	if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* 모바일 메뉴: 맨 아래에 아트너아카데미(교육 신청·수강) 바로가기 추가 */
(function(){
	function add(){
		var ul = document.querySelector('.nav-menu > ul'); if(!ul || ul.querySelector('.rn-m-edu')) return;
		var li = document.createElement('li'); li.className = 'rn-m-edu';
		li.innerHTML = '<a href="http://211.233.211.66/courses" target="_blank" rel="noopener">아트너아카데미 교육센터 ↗</a>';
		ul.appendChild(li);
	}
	if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(add, 0); }); else setTimeout(add, 0);
	window.addEventListener('load', add);
})();
