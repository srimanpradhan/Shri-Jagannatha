(function () {
  const backBtn = document.getElementById("backHomeLink");
  const homeUrl = "home.html";

  if (backBtn) {
    backBtn.addEventListener("click", function (e) {
      e.preventDefault();
      window.location.href = homeUrl;
    });
  }

  document.querySelectorAll("[data-nibasa-card]").forEach((card) => {
    const mainPhoto = card.querySelector("[data-main-photo]");
    const thumbs = card.querySelectorAll(".thumb-btn");

    thumbs.forEach((btn) => {
      btn.addEventListener("click", function () {
        const nextSrc = this.getAttribute("data-photo");
        if (!nextSrc || !mainPhoto) return;

        thumbs.forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-pressed", "false");
        });
        this.classList.add("active");
        this.setAttribute("aria-pressed", "true");
        mainPhoto.src = nextSrc;
      });
    });
  });
})();
