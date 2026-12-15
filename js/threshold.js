(() => {
  const trigger = document.getElementById("threshold-sigil");
  const overlay = document.getElementById("invocation");
  const closeButton = document.getElementById("close-invocation");
  const status = document.getElementById("invocation-status");
  const choices = [...document.querySelectorAll(".sigil-choice")];

  // Ceremonial front-end sequence, not secure authentication.
  const sequence = [
    "breath",
    "origin",
    "will",
    "water",
    "sight",
    "earth",
    "grove",
    "fire",
    "dream"
  ];

  let position = 0;
  let completed = false;

  function openInvocation() {
    if (completed) return;
    overlay.classList.add("visible");
    overlay.setAttribute("aria-hidden", "false");
    status.textContent = "The seal is dormant";
  }

  function closeInvocation() {
    overlay.classList.remove("visible");
    overlay.setAttribute("aria-hidden", "true");
  }

  function resetSequence(message) {
    position = 0;
    choices.forEach(button => button.classList.remove("selected"));
    status.textContent = message;
  }

  function completeInvocation() {
    completed = true;
    document.body.classList.add("awakened");
    status.textContent = "The passage is open";

    window.setTimeout(() => {
      window.location.assign("/dashboard/");
    }, 1100);
  }

  trigger.addEventListener("click", openInvocation);

  trigger.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openInvocation();
    }
  });

  closeButton.addEventListener("click", closeInvocation);

  overlay.addEventListener("click", event => {
    if (event.target === overlay) closeInvocation();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeInvocation();
  });

  choices.forEach(button => {
    button.addEventListener("click", () => {
      if (completed) return;

      const selected = button.dataset.sigil;

      if (selected !== sequence[position]) {
        resetSequence("The pattern fades · Begin again");
        return;
      }

      button.classList.add("selected");
      position += 1;

      status.textContent = position === sequence.length
        ? "The ninefold seal answers"
        : `The seal remembers · ${position} of 9`;

      if (position === sequence.length) {
        completeInvocation();
      }
    });
  });
})();
