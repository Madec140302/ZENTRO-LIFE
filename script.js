
/* ============================================
   ZENTRO LIFE
   JavaScript + Supabase Authentication
   Version 0.2
============================================ */

"use strict";

// ============================================
// DOM ELEMENTS
// ============================================

const notification = document.getElementById("notification");
const exploreButton = document.getElementById("exploreBtn");
const serviceButtons = document.querySelectorAll(".modules button");

const authForm = document.getElementById("authForm");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const loginButton = document.getElementById("loginBtn");
const signupButton = document.getElementById("signupBtn");
const logoutButton = document.getElementById("logoutBtn");

const authSection = document.getElementById("authSection");
const playerSection = document.getElementById("playerSection");
const authMessage = document.getElementById("authMessage");

const playerUsername = document.getElementById("playerUsername");
const playerEmail = document.getElementById("playerEmail");
const playerStat = document.getElementById("playerStat");
const balanceStat = document.getElementById("balanceStat");

// ============================================
// NOTIFICATION SYSTEM
// ============================================

let notificationTimer = null;

function showNotification(message) {
  if (!notification) return;

  notification.textContent = message;
  notification.classList.add("show");

  if (notificationTimer !== null) {
    clearTimeout(notificationTimer);
  }

  notificationTimer = setTimeout(() => {
    notification.classList.remove("show");
    notificationTimer = null;
  }, 3000);
}

// ============================================
// EXPLORE SUNCOAST
// ============================================

if (exploreButton) {
  exploreButton.addEventListener("click", () => {
    showNotification("Bienvenue à SUNCOAST !");
  });
}

// ============================================
// SERVICES MENU
// ============================================

serviceButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const page = button.dataset.page;

    if (!page) {
      showNotification("Service indisponible.");
      return;
    }

    showNotification(page + " : module en préparation.");
  });
});

// ============================================
// SUPABASE
// ============================================

let supabase = null;
let currentAuthMode = "login";

function showAuthMessage(message, isError = false) {
  if (!authMessage) return;

  authMessage.textContent = message;
  authMessage.style.color = isError ? "#ff7070" : "#ff3988";
}

function setAuthButtonsDisabled(disabled) {
  if (loginButton) loginButton.disabled = disabled;
  if (signupButton) signupButton.disabled = disabled;
  if (logoutButton) logoutButton.disabled = disabled;
}

function displayLoggedOut() {
  if (authSection) authSection.hidden = false;
  if (playerSection) playerSection.hidden = true;

  if (playerUsername) playerUsername.textContent = "JOUEUR";
  if (playerEmail) playerEmail.textContent = "";

  if (playerStat) playerStat.textContent = "NEW CITIZEN";
  if (balanceStat) balanceStat.textContent = "100 000 Z$";
}

function displayLoggedIn(user, profile) {
  if (authSection) authSection.hidden = true;
  if (playerSection) playerSection.hidden = false;

  const username = profile.username || "Zentro Citizen";
  const balance = Number(profile.balance || 0);

  if (playerUsername) {
    playerUsername.textContent = username;
  }

  if (playerEmail) {
    playerEmail.textContent = user.email || "";
  }

  if (playerStat) {
    playerStat.textContent = username;
  }

  if (balanceStat) {
    balanceStat.textContent =
      balance.toLocaleString("fr-FR") + " Z$";
  }
}

// ============================================
// LOAD PLAYER PROFILE
// ============================================

async function loadPlayerProfile(user) {
  if (!supabase || !user) return;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("username, balance, level, xp")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    console.error("Erreur de chargement du profil :", error);

    showAuthMessage(
      "Compte connecté, mais profil introuvable. Vérifie le déclencheur Supabase.",
      true
    );

    return;
  }

  displayLoggedIn(user, profile);

  showAuthMessage("Bienvenue à SUNCOAST, " + profile.username + " !");
}

// ============================================
// LOGIN / SIGNUP
// ============================================

async function handleAuthentication(mode) {
  if (!supabase || !authEmail || !authPassword) {
    showAuthMessage("Le système de connexion n'est pas disponible.", true);
    return;
  }

  const email = authEmail.value.trim();
  const password = authPassword.value;

  if (!email || !password) {
    showAuthMessage("Remplis ton adresse e-mail et ton mot de passe.", true);
    return;
  }

  if (password.length < 8) {
    showAuthMessage("Le mot de passe doit contenir au moins 8 caractères.", true);
    return;
  }

  setAuthButtonsDisabled(true);
  showAuthMessage(
    mode === "signup"
      ? "Création de ton compte en cours..."
      : "Connexion en cours..."
  );

  try {
    let result;

    if (mode === "signup") {
      result = await supabase.auth.signUp({
        email,
        password
      });
    } else {
      result = await supabase.auth.signInWithPassword({
        email,
        password
      });
    }

    if (result.error) {
      throw result.error;
    }

    const user = result.data.user;
    const session = result.data.session;

    if (!user) {
      throw new Error("Impossible de récupérer le compte joueur.");
    }

    if (mode === "signup" && !session) {
      showAuthMessage(
        "Compte créé ! Vérifie ta boîte mail pour confirmer ton adresse avant de te connecter."
      );
      return;
    }

    if (session) {
      await loadPlayerProfile(user);
      showNotification("Connexion réussie !");
    }

  } catch (error) {
    console.error("Erreur d'authentification :", error);

    showAuthMessage(
      error.message || "Une erreur est survenue. Réessaie.",
      true
    );

  } finally {
    setAuthButtonsDisabled(false);
  }
}

// ============================================
// AUTHENTICATION EVENTS
// ============================================

if (authForm) {
  authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleAuthentication("login");
  });
}

if (signupButton) {
  signupButton.addEventListener("click", () => {
    handleAuthentication("signup");
  });
}

if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    if (!supabase) return;

    setAuthButtonsDisabled(true);

    const { error } = await supabase.auth.signOut();

    setAuthButtonsDisabled(false);

    if (error) {
      showAuthMessage(error.message, true);
      return;
    }

    displayLoggedOut();
    showAuthMessage("Tu es maintenant déconnecté.");
    showNotification("Déconnexion réussie.");
  });
}

// ============================================
// INITIALIZE SUPABASE
// ============================================

async function initializeSupabase() {
  try {
    showAuthMessage("Connexion aux services ZENTRO...");

    const [supabaseLibrary, config] = await Promise.all([
      import("https://esm.sh/@supabase/supabase-js@2"),
      import("./supabase-config.js")
    ]);

    const { createClient } = supabaseLibrary;

    supabase = createClient(
      config.SUPABASE_URL,
      config.SUPABASE_PUBLISHABLE_KEY
    );

    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw error;
    }

    if (data.session) {
      await loadPlayerProfile(data.session.user);
    } else {
      displayLoggedOut();
      showAuthMessage("Connecte-toi ou crée ton compte ZENTRO.");
    }

    supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        displayLoggedOut();
      }
    });

    console.log("ZENTRO LIFE : Supabase connecté.");

  } catch (error) {
    console.error("Erreur Supabase :", error);

    showAuthMessage(
      "Impossible de contacter Supabase. Vérifie la configuration et ta connexion Internet.",
      true
    );
  }
}

// ============================================
// INITIALIZATION
// ============================================

function initializeZentroLife() {
  console.log("--------------------------------");
  console.log("ZENTRO LIFE");
  console.log("Version: 0.2");
  console.log("Location: SUNCOAST");
  console.log("Status: INITIALIZED");
  console.log("--------------------------------");

  showNotification("Bienvenue dans ZENTRO LIFE.");

  initializeSupabase();
}

initializeZentroLife();
