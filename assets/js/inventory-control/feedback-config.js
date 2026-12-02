FeedbackBoard.configure({
  showTags: true,
  getDb: function () { return fbDb; },
  formatTime: function (d) { return formatDateTimeShort(d); }
});
