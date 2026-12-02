  document.getElementById('usageDateInput').value = todayStr();
  initUsageItemRows();
  (function initDailyUsageRange() {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 13);
    const fmt = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    dailyUsageStartDate = fmt(start);
    dailyUsageEndDate = fmt(end);
    document.getElementById('dailyRangeStart').value = dailyUsageStartDate;
    document.getElementById('dailyRangeEnd').value = dailyUsageEndDate;
  })();
  switchInvSubmenu('usage');

  (function watchAuthEmailForDevisi() {
    let lastSeenEmail = window.__authUserEmail || null;
    setInterval(function () {
      if (window.__authUserEmail !== lastSeenEmail) {
        lastSeenEmail = window.__authUserEmail;
        updateUsageFormVisibility();
      }
    }, 500);
  })();

  if (window.firebase && firebase.auth) {
    firebase.auth().onAuthStateChanged(function (user) {
      if (user) { initInventoryFirebaseSync(); FeedbackBoard.start(); }
    });
  }
