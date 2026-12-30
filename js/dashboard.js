import { supabase } from "./supabase.js";

const userEmail = document.getElementById("userEmail");
const logoutButton = document.getElementById("logoutButton");

async function protectPage() {
  const { data, error } = await supabase.auth.getSession();

  if (error || !data.session) {
    window.location.replace("login.html");
    return;
  }

  userEmail.textContent = data.session.user.email;
}

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;

  const { error } = await supabase.auth.signOut();

  if (error) {
    userEmail.textContent = error.message;
    logoutButton.disabled = false;
    return;
  }

  window.location.replace("login.html");
});

protectPage();
