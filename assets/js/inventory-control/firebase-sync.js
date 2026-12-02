  function initInventoryFirebaseSync() {
    if (fbDb) return;
    try {
      fbDb = firebase.database();
    } catch (e) {
      console.error('Gagal connect Firebase Database:', e);
      return;
    }

    FACILITIES.forEach(function (facility) {
      fbDb.ref(FB_ROOT + '/' + facility + '/stock').on('value', function (snap) {
        stockDataByFacility[facility] = snap.val() || {};
        if (facility === currentFacility) {
          renderStockTable();
          renderAssetMasterTable();
          populateAssetSelect();
          renderUsageDashboard();
          renderLowStockBanner();
        }
      });

      fbDb.ref(FB_ROOT + '/' + facility + '/usageLogs').limitToLast(500).on('value', function (snap) {
        usageLogsDataByFacility[facility] = snap.val() || {};
        if (facility === currentFacility) renderUsageDashboard();
      });

      fbDb.ref(FB_ROOT + '/' + facility + '/assetMaster').on('value', function (snap) {
        assetMasterByFacility[facility] = snap.val() || {};
        if (facility === currentFacility) {
          renderAssetMasterTable();
          populateAssetNameSelect();
        }
      });

      fbDb.ref(FB_ROOT + '/' + facility + '/auditLog').limitToLast(300).on('value', function (snap) {
        auditLogByFacility[facility] = snap.val() || {};
        if (facility === currentFacility) renderAuditLogTable();
      });
    });
  }

