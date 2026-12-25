(function () {
  const backBtn = document.getElementById("backHomeLink");
  const homeUrl = "home.html";

  if (backBtn) {
    backBtn.addEventListener("click", function (e) {
      e.preventDefault();
      window.location.href = homeUrl;
    });
  }
})();
