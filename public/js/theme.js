// Runs before the page is drawn, so there is no light/dark flash
(function () {
  try {
    var saved = JSON.parse(localStorage.getItem('fa.theme'));
    var theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
