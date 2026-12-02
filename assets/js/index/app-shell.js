 var TABS = {
    "rest-time": { iframe: "iframeRestTime", btn: "tabBtnRestTime" },
    "performance-bagger": { iframe: "iframePerformanceBagger", btn: "tabBtnPerformanceBagger" },
    "inbound": { iframe: "iframeInbound", btn: "tabBtnInbound" },
    "outbound": { iframe: "iframeOutbound", btn: "tabBtnOutbound" },
    "inventory-control": { iframe: "iframeInventoryControl", btn: "tabBtnInventoryControl" }
  };
  var ODYSSEY_TAB = { iframe: "iframeOdyssey", btn: "tabBtnOdyssey" };

  window.addEventListener("authReady", function (e) {
    var allowedTabs = (e.detail && e.detail.allowedTabs) || Object.keys(TABS);

    Object.keys(TABS).forEach(function (key) {
      var cfg = TABS[key];
      var btn = document.getElementById(cfg.btn);
      var iframe = document.getElementById(cfg.iframe);
      var allowed = allowedTabs.indexOf(key) !== -1;

      btn.style.display = allowed ? "" : "none";
      if (allowed && !iframe.src) iframe.src = iframe.dataset.src;
    });

    odysseyAllowed = allowedTabs.indexOf("odyssey") !== -1;
    var odysseyBtn = document.getElementById(ODYSSEY_TAB.btn);
    var odysseyIframe = document.getElementById(ODYSSEY_TAB.iframe);
    odysseyBtn.style.display = odysseyAllowed ? "" : "none";
    if (odysseyAllowed && !odysseyIframe.src) odysseyIframe.src = odysseyIframe.dataset.src;

    var defaultTab = allowedTabs[0];
    if (defaultTab) showTab(defaultTab);
  });

  var tabReady = {};
  var pendingSubmenu = {};
  ["outbound", "inventory-control"].forEach(function (tab) {
    tabReady[tab] = false;
    document.getElementById(TABS[tab].iframe).addEventListener("load", function () {
      tabReady[tab] = true;
      if (pendingSubmenu[tab]) {
        sendSubmenu(tab, pendingSubmenu[tab]);
        pendingSubmenu[tab] = null;
      }
    });
  });

  function sendSubmenu(tab, submenu) {
    document.getElementById(TABS[tab].iframe).contentWindow.postMessage(
      { source: "pkydc", type: "setSubmenu", submenu: submenu }, "*"
    );
  }

  function showTab(tab, submenu) {
    if (tab !== "odyssey" && !TABS[tab]) return;
    if (tab === "odyssey" && !odysseyAllowed) return;

    Object.keys(TABS).forEach(function (key) {
      var isActive = key === tab;
      document.getElementById(TABS[key].iframe).classList.toggle("active", isActive);
      document.getElementById(TABS[key].btn).classList.toggle("active", isActive);
    });
    document.getElementById(ODYSSEY_TAB.btn).classList.toggle("active", tab === "odyssey");

    setOdysseyMode(tab === "odyssey" ? "tab" : "hidden");

    updateOdysseyFabVisibility(tab);

    if (submenu && tabReady.hasOwnProperty(tab)) {
      if (tabReady[tab]) sendSubmenu(tab, submenu);
      else pendingSubmenu[tab] = submenu;
    }

    var targetIframe = document.getElementById(tab === "odyssey" ? ODYSSEY_TAB.iframe : TABS[tab].iframe);
    if (targetIframe && targetIframe.src) {
      targetIframe.contentWindow.postMessage({ source: "pkydc", type: "collapseSidebarGroups" }, "*");
    }
  }

  window.addEventListener("message", function (e) {
    if (e.origin !== window.location.origin) return;
    var data = e.data;
    if (!data || data.source !== "pkydc") return;
    if (data.type === "switchTab") {
      showTab(data.tab, data.submenu);
    }
  });

  var odysseyAllowed = false;
  var odysseyMode = "hidden";

  function updateOdysseyFabVisibility(activeTab) {
    var fabWrap = document.getElementById("odysseyAsk");
    if (!fabWrap) return;
    var shouldShow = odysseyAllowed && activeTab !== "odyssey";
    fabWrap.classList.toggle("odyssey-hidden", !shouldShow);
  }

  function setOdysseyMode(mode) {
    if (mode === odysseyMode) return;
    odysseyMode = mode;
    var popup = document.getElementById("odysseyPopup");
    var fab = document.getElementById("odysseyAsk");
    popup.classList.toggle("show", mode !== "hidden");
    popup.classList.toggle("tab-mode", mode === "tab");
    fab.classList.toggle("is-open", mode === "popup");
  }

  function openOdysseyPopup() {
    if (!odysseyAllowed || odysseyMode === "popup") return;
    setOdysseyMode("popup");
  }
  function closeOdysseyPopup() {
    if (odysseyMode !== "popup") return;
    setOdysseyMode("hidden");
  }
  function toggleOdysseyPopup() {
    if (odysseyMode === "popup") closeOdysseyPopup(); else openOdysseyPopup();
  }

  document.getElementById("odysseyPopupCloseBtn").addEventListener("click", closeOdysseyPopup);
  document.getElementById("odysseyExpandBtn").addEventListener("click", function () {
    showTab("odyssey");
  });
  document.getElementById("odysseyRefreshBtn").addEventListener("click", function () {
    var iframe = document.getElementById(ODYSSEY_TAB.iframe);
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({ source: "pkydc", type: "odysseyRefresh" }, "*");
    }
  });

  document.getElementById("odysseyAsk").addEventListener("click", toggleOdysseyPopup);

  (function setupOdysseyPopupResize() {
    var popup = document.getElementById("odysseyPopup");
    var handle = document.getElementById("odysseyResizeHandle");
    if (!popup || !handle) return;
    var resizing = false, startX = 0, startY = 0, startW = 0, startH = 0;

    function pointerXY(e) {
      var p = (e.touches && e.touches[0]) || e;
      return { x: p.clientX, y: p.clientY };
    }
    function onDown(e) {
      resizing = true;
      popup.classList.add("resizing");
      var rect = popup.getBoundingClientRect();
      var p = pointerXY(e);
      startX = p.x; startY = p.y; startW = rect.width; startH = rect.height;
      if (e.cancelable) e.preventDefault();
    }
    function onMove(e) {
      if (!resizing) return;
      if (e.cancelable) e.preventDefault();
      var p = pointerXY(e);
      var dx = p.x - startX, dy = p.y - startY;
      popup.style.width = (startW - dx) + "px";
      popup.style.height = (startH + dy) + "px";
    }
    function onUp() {
      resizing = false;
      popup.classList.remove("resizing");
    }

    handle.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    handle.addEventListener("touchstart", onDown, { passive: false });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
  })();
