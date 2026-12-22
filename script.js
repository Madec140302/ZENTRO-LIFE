
/* ============================================
   ZENTRO LIFE
   Official JavaScript
   Version 0.1
============================================ */

"use strict";

// DOM ELEMENTS
const notification = document.getElementById("notification");
const exploreButton = document.getElementById("exploreBtn");
const serviceButtons = document.querySelectorAll(".modules button");

// NOTIFICATION SYSTEM
let notificationTimer = null;

function showNotification(message) {
  if (!notification) {
    console.error("ZENTRO LIFE: notification element not found.");
    return;
  }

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

// EXPLORE SUNCOAST
if (exploreButton) {
  exploreButton.addEventListener("click", () => {
    showNotification("Bienvenue à SUNCOAST !");
  });
}

// SERVICES MENU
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

// INITIALIZATION
function initializeZentroLife() {
  console.log("--------------------------------");
  console.log("ZENTRO LIFE");
  console.log("Version: 0.1");
  console.log("Location: SUNCOAST");
  console.log("Status: INITIALIZED");
  console.log("--------------------------------");

  showNotification("Bienvenue dans ZENTRO LIFE.");
}

initializeZentroLife();
