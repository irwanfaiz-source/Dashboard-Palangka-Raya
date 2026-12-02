AppShellBridge.init({
  links: AppSidebar.bridgeLinks(),
  onMessage: function (data) {
    if (data.type === 'setSubmenu' && data.submenu) switchInvSubmenu(data.submenu);
  }
});
