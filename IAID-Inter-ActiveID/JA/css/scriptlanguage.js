// FILE: ./css/scriptlanguage.js
// Language selection persistence - Inter-ActiveID (Juan Arias)

(function () {
  "use strict";

  // Clave aislada para la tarjeta de Inter-ActiveID (Juan Arias)
  const STORAGE_KEY = "iaidJALanguage";
  const SUPPORTED_LANGUAGES = ["es", "en", "pt"];

  function applyLanguage(language) {
    if (!SUPPORTED_LANGUAGES.includes(language)) {
      language = "es";
    }

    SUPPORTED_LANGUAGES.forEach((lang) => {
      const texts = document.querySelectorAll(`.lang-${lang}`);
      texts.forEach((text) => {
        text.style.display = lang === language ? "block" : "none";
      });

      const btn = document.getElementById(`btn-${lang}`);
      if (btn) {
        btn.classList.toggle("selected-lang", lang === language);
      }
    });

    document.documentElement.lang = language;

    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch (e) {}

    window.dispatchEvent(
      new CustomEvent("app:language-changed", {
        detail: { language }
      })
    );
  }

  window.setLanguage = function setLanguage(language) {
    if (!SUPPORTED_LANGUAGES.includes(language)) {
      language = "es";
    }

    applyLanguage(language);
  };

  document.addEventListener("DOMContentLoaded", function () {
    let savedLanguage = "es";
    try {
      savedLanguage = localStorage.getItem(STORAGE_KEY) || "es";
    } catch (e) {}
    applyLanguage(savedLanguage);
  });
})();