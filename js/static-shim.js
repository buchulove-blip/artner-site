/* Static-site shim: serves former server-side endpoints from embedded data. */
(function ($) {
  var D = window.ARTNER_STATIC || {};
  var origAjax = $.ajax;
  $.ajax = function (opts) {
    if (typeof opts === 'string') { opts = $.extend({ url: opts }, arguments[1] || {}); }
    var url = (opts && opts.url) || '';
    var key = url.split('?')[0].split('/').pop();
    if (key === 'ajax_getYoutube.php' || key === 'ajax_getYoutube.html') {
      var idx = opts.data && opts.data.idx;
      var res = (D.youtube || {})[idx] || '';
      var d = $.Deferred();
      setTimeout(function () { opts.success && opts.success(res, "success"); d.resolve(res); }, 0);
      return d.promise();
    }
    if (key === 'ajax_get_products.php') {
      var d3 = $.Deferred();
      setTimeout(function () { opts.success && opts.success(D.products, "success"); d3.resolve(D.products); }, 0);
      return d3.promise();
    }
    if (/^pop_(privacy|email)\.html$/.test(key) && /^https?:/.test(location.protocol)) return origAjax.apply(this, arguments);  // 웹에서는 실제 파일을 읽음
    if (D.fragments && D.fragments[key] !== undefined) {
      var html = D.fragments[key];
      var d2 = $.Deferred();
      setTimeout(function () { opts.success && opts.success(html, "success"); d2.resolve(html); }, 0);
      return d2.promise();
    }
    return origAjax.apply(this, arguments);
  };
  // Inquiry forms posted to a server script; on a static site they cannot be submitted.
  var origSubmit = HTMLFormElement.prototype.submit;
  HTMLFormElement.prototype.submit = function () {
    if ((this.getAttribute('action') || '').indexOf('online_evn') !== -1) {
      alert('온라인 접수는 현재 이용할 수 없습니다.\n전화(' + (D.tel || '') + ')로 문의해 주시기 바랍니다.');
      return;
    }
    return origSubmit.apply(this, arguments);
  };
  $(document).on('submit', 'form[action*="online_evn"]', function (e) {
    e.preventDefault(); HTMLFormElement.prototype.submit.call(this); return false;
  });
})(jQuery);
