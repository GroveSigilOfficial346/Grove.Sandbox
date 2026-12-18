import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/+esm";

const supabase = createClient(
  "https://tjbqkmgavwqcdiovxgoj.supabase.co",
  "sb_publishable_nnlEwNz6LnM-tYB9wNYVmA_2teHGpri",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);

const forms = {
  signup: document.querySelector("#signup-form"),
  login: document.querySelector("#login-form"),
  recovery: document.querySelector("#recovery-form"),
  update: document.querySelector("#update-form"),
  session: document.querySelector("#session-panel")
};

const buttons = {
  signup: document.querySelector("#show-signup"),
  login: document.querySelector("#show-login"),
  recovery: document.querySelector("#show-recovery")
};

const title = document.querySelector("#page-title");
const status = document.querySelector("#status");
const sessionEmail = document.querySelector("#session-email");
const signoutButton = document.querySelector("#signout-button");

function message(value) {
  status.textContent = value;
}

function showView(view) {
  Object.entries(forms).forEach(([name, element]) => {
    element.classList.toggle("hidden", name !== view);
  });

  buttons.signup.classList.toggle(
    "hidden",
    view !== "login"
  );

  buttons.login.classList.toggle(
    "hidden",
    !["signup", "recovery"].includes(view)
  );

  buttons.recovery.classList.toggle(
    "hidden",
    view !== "login"
  );

  title.textContent = {
    signup: "CREATE ACCOUNT",
    login: "LOG IN",
    recovery: "PASSWORD RECOVERY",
    update: "UPDATE PASSWORD",
    session: "ACCOUNT"
  }[view];

  message("");
}

function showSession(user) {
  showView("session");
  sessionEmail.textContent = user?.email || "Account active";
}

buttons.signup.addEventListener("click", () => {
  showView("signup");
});

buttons.login.addEventListener("click", () => {
  showView("login");
});

buttons.recovery.addEventListener("click", () => {
  showView("recovery");
});

forms.signup.addEventListener("submit", async (event) => {
  event.preventDefault();

  const form = new FormData(forms.signup);

  message("Creating account…");

  try {
    const { data, error } = await supabase.auth.signUp({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
      options: {
        emailRedirectTo: `${location.origin}/auth.html`
      }
    });

    if (error) throw error;

    if (data.session?.user) {
      showSession(data.user);
    } else {
      forms.signup.reset();
      message("Account created. Check your email to confirm your account.");
    }
  } catch (error) {
    message(error.message || "Unable to create account.");
  }
});

forms.login.addEventListener("submit", async (event) => {
  event.preventDefault();

  const form = new FormData(forms.login);

  message("Logging in…");

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email")).trim(),
      password: String(form.get("password"))
    });

    if (error) throw error;

    showSession(data.user);
  } catch (error) {
    message(error.message || "Unable to log in.");
  }
});

forms.recovery.addEventListener("submit", async (event) => {
  event.preventDefault();

  const form = new FormData(forms.recovery);
  const email = String(form.get("email")).trim();

  message("Sending recovery email…");

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth.html?mode=recovery`
    });

    if (error) throw error;

    message("If the account exists, a recovery email has been sent.");
  } catch (error) {
    message(error.message || "Unable to send recovery email.");
  }
});

forms.update.addEventListener("submit", async (event) => {
  event.preventDefault();

  const form = new FormData(forms.update);

  message("Updating password…");

  try {
    const { error } = await supabase.auth.updateUser({
      password: String(form.get("password"))
    });

    if (error) throw error;

    history.replaceState({}, document.title, "auth.html");
    message("Password updated.");

    const { data } = await supabase.auth.getUser();

    if (data.user) showSession(data.user);
  } catch (error) {
    message(error.message || "Unable to update password.");
  }
});

signoutButton.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    message(error.message);
    return;
  }

  forms.login.reset();
  showView("login");
  message("You are logged out.");
});

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "PASSWORD_RECOVERY") {
    showView("update");
    return;
  }

  if (session?.user) {
    showSession(session.user);
  }
});

const params = new URLSearchParams(location.search);
const mode = params.get("mode");

if (mode === "recovery") {
  showView("update");
} else {
  const { data } = await supabase.auth.getSession();

  if (data.session?.user) {
    showSession(data.session.user);
  } else {
    showView(mode === "signup" ? "signup" : "login");
  }
}
