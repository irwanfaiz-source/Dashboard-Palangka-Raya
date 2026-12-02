 const FB_ROOT = "inventoryControl";
  const FACILITIES = ["SOC"];
  let fbDb = null;
  let stockDataByFacility = { SOC: {} };
  let usageLogsDataByFacility = { SOC: {} };
  let assetItNcaByFacility = { SOC: {} };
  let auditLogByFacility = { SOC: {} };
  let assetMasterByFacility = { SOC: {} };
  let lowStockBannerDismissed = false;
  let auditLogFilterQuery = '';
  let auditLogFilterModule = '';
  let assetItNcaFilterQuery = '';
  let assetItNcaFilterJenis = '';
  let dashboardDevisiFilter = '';
  let dailyUsageChart = null;
  let monthlyTrendChart = null;
  let lastReportData = { topAsset: [], dailyChart: { rows: [], start: '', end: '' }, monthlyTrend: [], lowStock: [] };
  let dailyUsageStartDate = null;
  let dailyUsageEndDate = null;
  let currentFacility = "SOC";
  let currentInvSubmenu = "usage";

  function getStockData() { return stockDataByFacility[currentFacility] || {}; }
  function getAssetItNcaData() { return assetItNcaByFacility[currentFacility] || {}; }
  function getLogsArr(facility) {
    const data = usageLogsDataByFacility[facility] || {};
    return Object.keys(data).map(function (id) { return Object.assign({ _key: id }, data[id]); });
  }

  const EHA_EMAILS = [
    "yoga.parera@spxexpress.com",
    "yuyun.lestari@spx-external.com",
    "ugbm_ismu.al-washit@spx-external.com",
    "rahman.ra@spx-external.com",
    "febrio.febrio@spx-external.com",
    "ramadhani@spx-external.com",
    "septhia.arifiani@spx-external.com"
  ];
  function getDevisiForEmail(email) {
    const e = (email || '').trim().toLowerCase();
    return EHA_EMAILS.indexOf(e) !== -1 ? 'EHA' : 'SOC';
  }
  function getCurrentUserDevisi() { return getDevisiForEmail(window.__authUserEmail); }

  function getDevisiLabel(code) { return code === 'EHA' ? t('inv.dash.ehaLabel') : t('inv.dash.socLabel'); }

  function updateUsageFormVisibility() {
    const devisi = getCurrentUserDevisi();
    document.getElementById('devisiFormBadge').innerText = getDevisiLabel(devisi);
    document.getElementById('usageLogTableHead').innerHTML =
      '<th>' + t('inv.th.date') + '</th><th>' + t('inv.th.asset') + '</th><th>' + t('inv.th.qty') + '</th><th>' + t('inv.th.division') + '</th><th>' + t('inv.th.inputBy') + '</th><th>' + t('inv.th.action') + '</th>';
  }

  function todayStr() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

