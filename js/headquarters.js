(() => {
  const buttons = [...document.querySelectorAll(".nav-item")];
  const views = [...document.querySelectorAll(".view")];
  const title = document.getElementById("page-title");

  const titles = {
    overview: "Overview",
    projects: "Projects",
    tasks: "Tasks",
    archive: "Notes & Archive",
    planning: "Planning",
    settings: "Settings"
  };

  function showView(name) {
    if (!titles[name]) return;

    buttons.forEach(button => {
      const active = button.dataset.view === name;
      button.classList.toggle("active", active);
      button.setAttribute("aria-current", active ? "page" : "false");
    });

    views.forEach(view => {
      view.classList.toggle("active", view.id === `view-${name}`);
    });

    title.textContent = titles[name];
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      showView(button.dataset.view);
    });
  });

  showView("overview");
})();
