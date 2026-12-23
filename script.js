
/* =========================================
   ZENTRO LIFE - SCRIPT PRINCIPAL
   Version 0.3
========================================= */

const APP_VERSION = "0.3";

// -----------------------------------------
// ELEMENTS DE L'INTERFACE
// -----------------------------------------

const notification = document.getElementById("notification");
const exploreButton = document.getElementById("exploreBtn");

const authSection = document.getElementById("authSection");
const playerSection = document.getElementById("playerSection");
const authForm = document.getElementById("authForm");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const loginButton = document.getElementById("loginBtn");
const signupButton = document.getElementById("signupBtn");
const logoutButton = document.getElementById("logoutBtn");
const authMessage = document.getElementById("authMessage");

const playerUsername = document.getElementById("playerUsername");
const playerEmail = document.getElementById("playerEmail");
const playerStat = document.getElementById("playerStat");
const balanceStat = document.getElementById("balanceStat");
const garageStat = document.getElementById("garageStat");

// Créateur de personnage
const characterCreator = document.getElementById("characterCreator");
const characterAvatar = document.getElementById("characterAvatar");
const characterName = document.getElementById("characterName");
const characterDescription = document.getElementById("characterDescription");
const characterGender = document.getElementById("characterGender");
const characterStyle = document.getElementById("characterStyle");
const generateCharacterButton = document.getElementById("generateCharacterBtn");
const saveCharacterButton = document.getElementById("saveCharacterBtn");

// Personnage sauvegardé
const savedCharacter = document.getElementById("savedCharacter");
const savedCharacterAvatar = document.getElementById("savedCharacterAvatar");
const savedCharacterName = document.getElementById("savedCharacterName");
const savedCharacterDescription = document.getElementById("savedCharacterDescription");
const editCharacterButton = document.getElementById("editCharacterBtn");

// -----------------------------------------
// VARIABLES
// -----------------------------------------

let supabase = null;
let currentUser = null;
let currentProfile = null;
let currentAppearance = null;
let isSavingCharacter = false;

// -----------------------------------------
// NOTIFICATIONS
// -----------------------------------------

function showNotification(message) {
  if (!notification) return;

  notification.textContent = message;
  notification.classList.add("show");

  setTimeout(() => {
    notification.classList.remove("show");
  }, 3000);
}

function showAuthMessage(message, isError = false) {
  if (!authMessage) return;

  authMessage.textContent = message;
  authMessage.style.color = isError ? "#ff5c75" : "#ff78ae";
}

// -----------------------------------------
// OUTILS
// -----------------------------------------

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function formatMoney(value) {
  return `${Number(value || 0).toLocaleString("fr-FR")} Z$`;
}

function isValidAppearance(appearance) {
  return (
    appearance &&
    typeof appearance === "object" &&
    ["male", "female"].includes(appearance.gender) &&
    ["streetwear", "luxury", "casual", "sport", "elegant"].includes(appearance.style)
  );
}

// -----------------------------------------
// GENERATION ALEATOIRE DU PERSONNAGE
// -----------------------------------------

function generateAppearance(gender, style) {
  const skinTones = [
    "Clair",
    "Mat",
    "Olive",
    "Brun",
    "Foncé"
  ];

  const hairColors = [
    "Noir",
    "Châtain",
    "Blond",
    "Brun",
    "Roux"
  ];

  const maleHairStyles = [
    "Dégradé",
    "Cheveux courts",
    "Boucles courtes",
    "Cheveux mi-longs"
  ];

  const femaleHairStyles = [
    "Cheveux longs",
    "Carré",
    "Queue-de-cheval",
    "Boucles"
  ];

  const outfitColors = [
    "Noir",
    "Blanc",
    "Gris",
    "Beige",
    "Bleu",
    "Rouge",
    "Rose",
    "Vert"
  ];

  const accessories = [
    "Aucun accessoire",
    "Lunettes de soleil",
    "Casquette",
    "Chaîne",
    "Montre"
  ];

  return {
    version: 1,
    gender,
    style,
    skinTone: randomItem(skinTones),
    hairColor: randomItem(hairColors),
    hairStyle: randomItem(
      gender === "male" ? maleHairStyles : femaleHairStyles
    ),
    outfitColor: randomItem(outfitColors),
    accessory: randomItem(accessories)
  };
}

// -----------------------------------------
// DESCRIPTION DU PERSONNAGE
// -----------------------------------------

function describeAppearance(appearance) {
  const genderLabel =
    appearance.gender === "male" ? "Masculin" : "Féminin";

  const styleLabels = {
    streetwear: "Streetwear",
    luxury: "Luxe",
    casual: "Décontracté",
    sport: "Sport",
    elegant: "Élégant"
  };

  return [
    `Genre : ${genderLabel}`,
    `Style : ${styleLabels[appearance.style] || appearance.style}`,
    `Peau : ${appearance.skinTone}`,
    `Cheveux : ${appearance.hairStyle}, ${appearance.hairColor}`,
    `Tenue : ${appearance.outfitColor}`,
    `Accessoire : ${appearance.accessory}`
  ].join(" • ");
}

// -----------------------------------------
// AFFICHAGE DU PERSONNAGE
// -----------------------------------------

function renderCharacterPreview(appearance) {
  if (!appearance) return;

  if (characterAvatar) {
    characterAvatar.textContent =
      appearance.gender === "male" ? "🧍" : "👩";
  }

  if (characterName) {
    characterName.textContent =
      currentProfile?.username || "Personnage ZENTRO";
  }

  if (characterDescription) {
    characterDescription.textContent =
      describeAppearance(appearance);
  }
}

function displaySavedCharacter(appearance) {
  if (!isValidAppearance(appearance)) return;

  currentAppearance = appearance;

  if (savedCharacterAvatar) {
    savedCharacterAvatar.textContent =
      appearance.gender === "male" ? "🧍" : "👩";
  }

  if (savedCharacterName) {
    savedCharacterName.textContent =
      currentProfile?.username || "Personnage ZENTRO";
  }

  if (savedCharacterDescription) {
    savedCharacterDescription.textContent =
      describeAppearance(appearance);
  }

  if (characterCreator) {
    characterCreator.hidden = true;
  }

  if (savedCharacter) {
    savedCharacter.hidden = false;
  }
}

// -----------------------------------------
// OUVERTURE DU CREATEUR
// -----------------------------------------

function openCharacterCreator(appearance = null) {
  if (!characterCreator) return;

  characterCreator.hidden = false;

  if (savedCharacter) {
    savedCharacter.hidden = true;
  }

  if (appearance && isValidAppearance(appearance)) {
    if (characterGender) {
      characterGender.value = appearance.gender;
    }

    if (characterStyle) {
      characterStyle.value = appearance.style;
    }

    currentAppearance = appearance;
    renderCharacterPreview(appearance);
    return;
  }

  const gender = characterGender?.value || "male";
  const style = characterStyle?.value || "streetwear";

  currentAppearance = generateAppearance(gender, style);
  renderCharacterPreview(currentAppearance);
}

// -----------------------------------------
// GENERER UN NOUVEAU PERSONNAGE
// -----------------------------------------

function handleGenerateCharacter() {
  const gender = characterGender?.value || "male";
  const style = characterStyle?.value || "streetwear";

  currentAppearance = generateAppearance(gender, style);

  renderCharacterPreview(currentAppearance);

  showNotification("Nouvelle apparence générée !");
}

// -----------------------------------------
// SAUVEGARDER LE PERSONNAGE
// -----------------------------------------

async function handleSaveCharacter() {
  if (!supabase || !currentUser || !currentAppearance) {
    showNotification("Impossible de sauvegarder le personnage.");
    return;
  }

  if (isSavingCharacter) return;

  if (!isValidAppearance(currentAppearance)) {
    showNotification("Apparence invalide.");
    return;
  }

  isSavingCharacter = true;

  if (saveCharacterButton) {
    saveCharacterButton.disabled = true;
    saveCharacterButton.textContent = "SAUVEGARDE...";
  }

  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        appearance: currentAppearance
      })
      .eq("id", currentUser.id)
      .select("appearance")
      .single();

    if (error) {
      throw error;
    }

    currentProfile.appearance = data.appearance;

    displaySavedCharacter(data.appearance);

    showNotification("Personnage sauvegardé !");
  } catch (error) {
    console.error("Erreur de sauvegarde du personnage :", error);
    showNotification("Erreur lors de la sauvegarde.");
  } finally {
    isSavingCharacter = false;

    if (saveCharacterButton) {
      saveCharacterButton.disabled = false;
      saveCharacterButton.textContent = "SAUVEGARDER MON PERSONNAGE";
    }
  }
}

// -----------------------------------------
// AFFICHAGE DU COMPTE
// -----------------------------------------

function displayLoggedOut() {
  currentUser = null;
  currentProfile = null;
  currentAppearance = null;

  if (authSection) authSection.hidden = false;
  if (playerSection) playerSection.hidden = true;

  if (characterCreator) characterCreator.hidden = true;
  if (savedCharacter) savedCharacter.hidden = true;

  if (authForm) authForm.reset();

  showAuthMessage("");
}

function displayLoggedIn(user, profile) {
  currentUser = user;
  currentProfile = profile;

  if (authSection) authSection.hidden = true;
  if (playerSection) playerSection.hidden = false;

  if (playerUsername) {
    playerUsername.textContent = profile.username || "Zentro_Player";
  }

  if (playerEmail) {
    playerEmail.textContent = user.email || "";
  }

  if (playerStat) {
    playerStat.textContent = `Niveau ${profile.level || 1}`;
  }

  if (balanceStat) {
    balanceStat.textContent = formatMoney(profile.balance);
  }

  if (garageStat) {
    garageStat.textContent = "0 véhicule";
  }

  if (isValidAppearance(profile.appearance)) {
    displaySavedCharacter(profile.appearance);
  } else {
    openCharacterCreator();
    showNotification("Crée ton personnage pour commencer !");
  }
}

// -----------------------------------------
// CHARGEMENT DU PROFIL
// -----------------------------------------

async function loadPlayerProfile(user) {
  const { data, error } = await supabase
    .from("profiles")
    .select("username, balance, level, xp, appearance")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("Erreur de chargement du profil :", error);
    showNotification("Impossible de charger ton profil.");
    return;
  }

  displayLoggedIn(user, data);
}

// -----------------------------------------
// CREATION DE COMPTE
// -----------------------------------------

async function handleSignup() {
  if (!supabase) return;

  const email = authEmail?.value.trim();
  const password = authPassword?.value;

  if (!email || !password) {
    showAuthMessage("Remplis ton adresse e-mail et ton mot de passe.", true);
    return;
  }

  if (password.length < 6) {
    showAuthMessage("Le mot de passe doit contenir au moins 6 caractères.", true);
    return;
  }

  if (signupButton) signupButton.disabled = true;

  showAuthMessage("Création du compte en cours...");

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if (error) throw error;

    if (data.session && data.user) {
      await loadPlayerProfile(data.user);
      showNotification("Compte ZENTRO créé !");
    } else {
      showAuthMessage(
        "Compte créé. Vérifie ton adresse e-mail si une confirmation est demandée."
      );
    }
  } catch (error) {
    console.error("Erreur d'inscription :", error);
    showAuthMessage(error.message || "Impossible de créer le compte.", true);
  } finally {
    if (signupButton) signupButton.disabled = false;
  }
}

// -----------------------------------------
// CONNEXION
// -----------------------------------------

async function handleLogin() {
  if (!supabase) return;

  const email = authEmail?.value.trim();
  const password = authPassword?.value;

  if (!email || !password) {
    showAuthMessage("Entre ton e-mail et ton mot de passe.", true);
    return;
  }

  if (loginButton) loginButton.disabled = true;

  showAuthMessage("Connexion en cours...");

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    await loadPlayerProfile(data.user);

    showNotification(
      `Bienvenue à SUNCOAST, ${currentProfile?.username || "joueur"} !`
    );
  } catch (error) {
    console.error("Erreur de connexion :", error);
    showAuthMessage(error.message || "Connexion impossible.", true);
  } finally {
    if (loginButton) loginButton.disabled = false;
  }
}

// -----------------------------------------
// DECONNEXION
// -----------------------------------------

async function handleLogout() {
  if (!supabase) return;

  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Erreur de déconnexion :", error);
    showNotification("Erreur lors de la déconnexion.");
    return;
  }

  displayLoggedOut();
  showNotification("Déconnexion réussie.");
}

// -----------------------------------------
// INITIALISATION SUPABASE
// -----------------------------------------

async function initializeSupabase() {
  try {
    const [supabaseLibrary, config] = await Promise.all([
      import("https://esm.sh/@supabase/supabase-js@2"),
      import("./supabase-config.js")
    ]);

    supabase = supabaseLibrary.createClient(
      config.SUPABASE_URL,
      config.SUPABASE_PUBLISHABLE_KEY
    );

    const {
      data: { session },
      error
    } = await supabase.auth.getSession();

    if (error) throw error;

    if (session?.user) {
      await loadPlayerProfile(session.user);
    } else {
      displayLoggedOut();
    }

    supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        displayLoggedOut();
      }
    });

    console.log("ZENTRO LIFE - Version", APP_VERSION);
    console.log("SUNCOAST - Connexion Supabase active");
  } catch (error) {
    console.error("Erreur d'initialisation :", error);
    showNotification("Connexion aux services impossible.");
  }
}

// -----------------------------------------
// EVENEMENTS DE L'INTERFACE
// -----------------------------------------

if (exploreButton) {
  exploreButton.addEventListener("click", () => {
    showNotification("Bienvenue à SUNCOAST !");
  });
}

document.querySelectorAll(".modules button").forEach((button) => {
  button.addEventListener("click", () => {
    const page = button.dataset.page;

    if (!page) {
      showNotification("Service indisponible.");
      return;
    }

    showNotification(`${page} : module en préparation.`);
  });
});

if (authForm) {
  authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    handleLogin();
  });
}

if (signupButton) {
  signupButton.addEventListener("click", handleSignup);
}

if (logoutButton) {
  logoutButton.addEventListener("click", handleLogout);
}

if (generateCharacterButton) {
  generateCharacterButton.addEventListener(
    "click",
    handleGenerateCharacter
  );
}

if (saveCharacterButton) {
  saveCharacterButton.addEventListener(
    "click",
    handleSaveCharacter
  );
}

if (editCharacterButton) {
  editCharacterButton.addEventListener("click", () => {
    openCharacterCreator(currentAppearance);
  });
}

// -----------------------------------------
// DEMARRAGE
// -----------------------------------------

initializeSupabase();
