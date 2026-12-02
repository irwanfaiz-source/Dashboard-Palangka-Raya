I18n.configure({
  autoStart: true,
  lookup: I18n.byKey(function () { return APP_I18N; }),
  onChange: function () {
    if (typeof renderForCurrentFacility === 'function') renderForCurrentFacility();
  }
});
