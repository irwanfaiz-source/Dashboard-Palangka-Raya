var AppShellBridge = (function () {
  'use strict';

  function targetOrigin() {
    return window.location.origin && window.location.origin !== 'null' ? window.location.origin : '*';
  }

  function hijack(id, tab, submenu, target) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', function (e) {
      e.preventDefault();
      window.top.postMessage({ source: 'pkydc', type: 'switchTab', tab: tab, submenu: submenu || null }, target);
    });
  }

  function init(opts) {
    opts = opts || {};
    if (window.self === window.top) return;
    var target = targetOrigin();
    (opts.links || []).forEach(function (l) { hijack(l[0], l[1], l[2], target); });

    window.addEventListener('message', function (e) {
      if (target !== '*' && e.origin !== target) return;
      var data = e.data;
      if (!data || data.source !== 'pkydc') return;
      if (data.type === 'collapseSidebarGroups' && typeof collapseAllSidebarGroups === 'function') collapseAllSidebarGroups();
      if (typeof opts.onMessage === 'function') opts.onMessage(data);
    });
  }

  return { init: init };
})();
