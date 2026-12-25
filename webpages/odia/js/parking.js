(function () {
  const backBtn = document.getElementById("backHomeLink");
  const homeUrl = "home.html";

  if (backBtn) {
    backBtn.addEventListener("click", function (e) {
      e.preventDefault();
      window.location.href = homeUrl;
    });
  }

  const tabs = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".station-list");

  tabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      const targetId = this.getAttribute("data-target");

      tabs.forEach((t) => {
        const isSelected = t === this;
        t.classList.toggle("active", isSelected);
        t.setAttribute("aria-selected", isSelected ? "true" : "false");
      });

      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    });
  });
})();
