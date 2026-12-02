function escapeHtml(str) {
  return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}


function showToast(message, type, durationMs) {
  type = type || 'info';
  var icon = type === 'ok' ? '✅' : (type === 'err' ? '⛔' : 'ℹ️');
  var stack = document.getElementById('toastStack');
  if (!stack) { console.warn('[toast]', message); return; }
  var el = document.createElement('div');
  el.className = 'toast-item ' + type;
  el.innerHTML = '<span class="toast-icon">' + icon + '</span>' +
    '<span class="toast-msg">' + escapeHtml(message) + '</span>' +
    '<button class="toast-close" onclick="this.parentElement.remove()">✕</button>';
  stack.appendChild(el);
  setTimeout(function () {
    if (el.parentElement) el.remove();
  }, durationMs || (type === 'err' ? 7000 : 4500));
}
