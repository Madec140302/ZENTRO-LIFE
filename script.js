
/* =========================================
   ZENTRO LIFE - SCRIPT PRINCIPAL
   Version 0.4
========================================= */

const APP_VERSION = "0.4";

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
const balanceStats = document.querySelectorAll("#balanceStat");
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

// Navigation
const navigationButtons = document.querySelectorAll(
  ".modules button, .nav-item"
);

const mainContent = document.querySelector(".main-content");
const heroSection = document.querySelector(".hero");
const accountSection = document.getElementById("account");

// -----------------------------------------
// VARIABLES
// -----------------------------------------

let supabase = null;
let currentUser = null;
let currentProfile = null;
let currentAppearance = null;
let isSavingCharacter = false;
let currentPage = "accueil";
let pageView = null;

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
    ["streetwear", "luxury", "casual", "sport", "elegant"].includes(
      appearance.style
    )
  );
}

function normalizePageName(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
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

  balanceStats.forEach((element) => {
    element.textContent = formatMoney(profile.balance);
  });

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
    showAuthMessage(
      "Remplis ton adresse e-mail et ton mot de passe.",
      true
    );
    return;
  }

  if (password.length < 6) {
    showAuthMessage(
      "Le mot de passe doit contenir au moins 6 caractères.",
      true
    );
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
    showAuthMessage(
      error.message || "Impossible de créer le compte.",
      true
    );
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
// CREATION DES PAGES DE NAVIGATION
// -----------------------------------------

function initializePageView() {
  if (!mainContent || pageView) return;

  pageView = document.createElement("section");
  pageView.id = "zentroPageView";
  pageView.className = "section-block";
  pageView.hidden = true;

  if (accountSection) {
    mainContent.insertBefore(pageView, accountSection);
  } else {
    mainContent.appendChild(pageView);
  }
}

function createModuleCard(title, description, status = "EN DÉVELOPPEMENT") {
  const card = document.createElement("article");
  card.className = "destination-card";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const paragraph = document.createElement("p");
  paragraph.textContent = description;

  const statusText = document.createElement("span");
  statusText.textContent = status;

  card.append(heading, paragraph, statusText);

  return card;
}

function renderModulePage(page) {
  if (!pageView) return;

  pageView.replaceChildren();

  const content = {
    garage: {
      title: "MON GARAGE",
      subtitle: "Ton espace automobile personnel.",
      cards: [
        [
          "Collection de véhicules",
          "Tes voitures possédées seront affichées ici."
        ],
        [
          "Personnalisation",
          "Prépare tes futures modifications et améliorations."
        ],
        [
          "Entretien",
          "Un espace dédié à la gestion de tes véhicules."
        ]
      ]
    },

    concessionnaire: {
      title: "CONCESSIONNAIRE",
      subtitle: "Découvre les véhicules disponibles à SUNCOAST.",
      cards: [
        [
          "Concession automobile",
          "Les catalogues de véhicules seront disponibles ici."
        ],
        [
          "Véhicules premium",
          "Un espace consacré aux modèles haut de gamme."
        ],
        [
          "Essais automobiles",
          "Les essais et découvertes de véhicules arriveront ici."
        ]
      ]
    },

    immobilier: {
      title: "IMMOBILIER",
      subtitle: "Construis ton patrimoine à SUNCOAST.",
      cards: [
        [
          "Appartements",
          "Découvre les futurs logements disponibles."
        ],
        [
          "Maisons",
          "Prépare l'achat de ta future propriété."
        ],
        [
          "Propriétés de luxe",
          "Les résidences prestigieuses de SUNCOAST."
        ]
      ]
    },

    carte: {
      title: "CARTE DE SUNCOAST",
      subtitle: "Explore les différents quartiers de la ville.",
      cards: [
        ["Downtown", "Le centre urbain et ses gratte-ciel."],
        ["Ocean Beach", "Les plages, les palmiers et le littoral."],
        ["Luxury Island", "Le quartier des propriétés prestigieuses."],
        ["Motor District", "Le rendez-vous des passionnés automobiles."],
        ["Residential City", "Les quartiers résidentiels."],
        ["Industrial Zone", "La zone industrielle et ses infrastructures."],
        ["International Airport", "L'aéroport international de SUNCOAST."]
      ]
    },

    economie: {
      title: "ÉCONOMIE",
      subtitle: "Gère ton argent et développe ton patrimoine.",
      cards: [
        [
          "Solde personnel",
          `Ton compte possède actuellement ${formatMoney(currentProfile?.balance)}.`
        ],
        [
          "Activités professionnelles",
          "Les métiers et revenus seront développés ici."
        ],
        [
          "Transactions",
          "L'historique de tes opérations sera disponible ici."
        ]
      ]
    }
  };

  const module = content[page];

  if (!module) return;

  const heading = document.createElement("h2");
  heading.textContent = module.title;

  const subtitle = document.createElement("p");
  subtitle.textContent = module.subtitle;

  const grid = document.createElement("div");
  grid.className = "destination-grid";

  module.cards.forEach(([title, description]) => {
    grid.appendChild(createModuleCard(title, description));
  });

  pageView.append(heading, subtitle, grid);
}

// -----------------------------------------
// NAVIGATION PRINCIPALE
// -----------------------------------------

function navigateToPage(rawPage) {
  const label = normalizePageName(rawPage);

  let page = "accueil";

  if (label.includes("personnage") || label.includes("profil")) {
    page = "personnage";
  } else if (label.includes("garage")) {
    page = "garage";
  } else if (label.includes("concessionnaire")) {
    page = "concessionnaire";
  } else if (label.includes("immobilier")) {
    page = "immobilier";
  } else if (label.includes("carte") || label.includes("ville")) {
    page = "carte";
  } else if (label.includes("economie")) {
    page = "economie";
  } else if (label.includes("accueil")) {
    page = "accueil";
  }

  currentPage = page;

  navigationButtons.forEach((button) => {
    const buttonPage = normalizePageName(
      button.dataset.page || button.textContent
    );

    const isActive =
      button === [...navigationButtons].find((item) => {
        const itemLabel = normalizePageName(
          item.dataset.page || item.textContent
        );

        if (page === "personnage") {
          return itemLabel.includes("personnage") ||
            itemLabel.includes("profil");
        }

        if (page === "carte") {
          return itemLabel.includes("carte") ||
            itemLabel.includes("ville");
        }

        return itemLabel.includes(page);
      });

    button.classList.toggle("active", isActive);

    if (isActive) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  if (heroSection) {
    heroSection.hidden = page !== "accueil";
  }

  if (accountSection) {
    accountSection.hidden =
      page !== "accueil" && page !== "personnage";
  }

  if (pageView) {
    pageView.hidden =
      page === "accueil" || page === "personnage";
  }

  if (page === "personnage") {
    if (!currentUser) {
      showNotification("Connecte-toi pour accéder à ton personnage.");
      if (accountSection) accountSection.hidden = false;
      authSection?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (accountSection) {
      accountSection.hidden = false;
      accountSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }

    return;
  }

  if (page !== "accueil") {
    renderModulePage(page);
  }

  if (mainContent) {
    mainContent.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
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

    supabase.auth.onAuthStateChange((event) => {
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

initializePageView();

if (exploreButton) {
  exploreButton.addEventListener("click", () => {
    showNotification("Bienvenue à SUNCOAST !");
    navigateToPage("personnage");
  });
}

navigationButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const page = button.dataset.page || button.textContent;
    navigateToPage(page);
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
