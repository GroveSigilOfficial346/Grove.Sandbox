import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/+esm";

const supabase = createClient(
  "https://sbeiqnmtwbhesmocqmuk.supabase.co",
  "sb_publishable_Y3v6vOl71LIJumZ_m7ANFA_fy1SrYJv",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);

const loginForm = document.querySelector("#login-form");
const recoveryForm = document.querySelector("#recovery-form");
const updateForm = document.querySelector("#update-form");
const sessionPanel = document.querySelector("#session-panel");
const sessionEmail = document.querySelector("#session-email");
const showRecovery = document.querySelector("#show-recovery");
const showLogin = document.querySelector("#show-login");
const signoutButton = document.querySelector("#signout-button");
const status = document.querySelector("#status");

function message(value) {
  status.textContent = value;
}

function showView(view) {
  loginForm.classList.toggle("hidden", view !== "login");
  recoveryForm.classList.toggle("hidden", view !== "recovery");
  updateForm.classList.toggle("hidden", view !== "update");
  sessionPanel.classList.toggle("hidden", view !== "session");

  showRecovery.classList.toggle("hidden", view !== "login");
  showLogin.classList.toggle(
    "hidden",
    view === "login" || view === "session"
  );

  message("");
}

function showSession(user) {
  showView("session");
  sessionEmail.textContent = user?.email || "Authenticated";
}

showRecovery.addEventListener("click", () => {
  showView("recovery");
});

showLogin.addEventListener("click", () => {
  showView("login");
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const form = new FormData(loginForm);

  message("Signing in…");

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: String(form.get("email")).trim(),
      password: String(form.get("password"))
    });

  if (error) {
    message(error.message);
    return;
  }

  showSession(data.user);
});

recoveryForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const form = new FormData(recoveryForm);
  const email = String(form.get("email")).trim();

  const redirectTo = new URL(
    "auth.html?mode=recovery",
    window.location.href
  ).toString();

  message("Sending recovery email…");

  const { error } =
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo
    });

  message(
    error
      ? error.message
      : "If that account exists, a recovery link has been sent."
  );
});

updateForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const form = new FormData(updateForm);
  const password = String(form.get("password"));

  message("Updating password…");

  const { error } = await supabase.auth.updateUser({
    password
  });

  if (error) {
    message(error.message);
    return;
  }

  history.replaceState({}, document.title, "auth.html");

  message("Password updated.");

  const { data } = await supabase.auth.getUser();

  if (data.user) {
    showSession(data.user);
  }
});

signoutButton.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    message(error.message);
    return;
  }

  loginForm.reset();
  showView("login");
  message("Signed out.");
});

supabase.auth.onAuthStateChange((event, session) => {
  if (
    event === "PASSWORD_RECOVERY" ||
    new URLSearchParams(location.search).get("mode") === "recovery"
  ) {
    showView("update");
    return;
  }

  if (session?.user) {
    showSession(session.user);
  }
});

const { data } = await supabase.auth.getSession();

if (new URLSearchParams(location.search).get("mode") === "recovery") {
  showView("update");
} else if (data.session?.user) {
  showSession(data.session.user);
} else {
  showView("login");
}
