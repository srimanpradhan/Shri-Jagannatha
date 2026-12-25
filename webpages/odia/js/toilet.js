(function () {
  const backBtn = document.getElementById("backHomeLink");
  const homeUrl = "home.html";

  if (backBtn) {
    backBtn.addEventListener("click", function (e) {
      e.preventDefault();
      backBtn.blur();
      window.location.href = homeUrl;
    });
  }

  window.addEventListener("pageshow", function () {
    if (backBtn) backBtn.blur();
  });
})();
