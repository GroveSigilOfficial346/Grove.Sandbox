import { supabase } from "./supabase.js";

const form = document.getElementById("authForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const submitButton = document.getElementById("submitButton");
const message = document.getElementById("message");

const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");

let mode = "login";

function showMessage(text) {
  message.textContent = text;
}

function setMode(nextMode) {
  mode = nextMode;

  loginTab.classList.toggle("active", mode === "login");
  signupTab.classList.toggle("active", mode === "signup");

  submitButton.textContent =
    mode === "login" ? "LOGIN" : "CREATE ACCOUNT";

  passwordInput.autocomplete =
    mode === "login" ? "current-password" : "new-password";

  showMessage("");
}

loginTab.addEventListener("click", () => setMode("login"));
signupTab.addEventListener("click", () => setMode("signup"));

async function redirectIfLoggedIn() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    showMessage(error.message);
    return;
  }

  if (data.session) {
    window.location.replace("dashboard.html");
  }
}

redirectIfLoggedIn();

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  submitButton.disabled = true;
  showMessage("PLEASE WAIT...");

  try {
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin + "/dashboard.html"
        }
      });

      if (error) throw error;

      if (data.session) {
        window.location.replace("dashboard.html");
      } else {
        showMessage(
          "Account created. Check your email to confirm your account."
        );
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      window.location.replace("dashboard.html");
    }
  } catch (error) {
    showMessage(error.message || "Authentication failed.");
  } finally {
    submitButton.disabled = false;
  }
});
