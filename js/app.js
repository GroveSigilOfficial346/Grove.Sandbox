"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const navigationButtons = document.querySelectorAll("[data-section]");
  const sections = document.querySelectorAll(".page-section");
  const sidebar = document.getElementById("sidebar");
  const menuToggle = document.getElementById("menuToggle");

  function showSection(sectionName) {
    const target = document.getElementById(`section-${sectionName}`);

    if (!target) {
      return;
    }

    sections.forEach((section) => {
      const isActive = section === target;
      section.hidden = !isActive;
      section.classList.toggle("active", isActive);
    });

    navigationButtons.forEach((button) => {
      const isActive = button.dataset.section === sectionName;
      button.classList.toggle("active", isActive);

      if (isActive) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });

    if (sidebar) {
      sidebar.classList.remove("open");
    }

    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
    }
  }

  navigationButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showSection(button.dataset.section);
    });
  });

  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      const isOpen = sidebar.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  const environment = document.body.dataset.environment;

  if (environment) {
    document.documentElement.dataset.environment = environment;
  }

  showSection("feed");
});
