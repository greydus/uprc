import { translations } from "./translations.js";

export function applyLanguage(language, onLanguageChange) {
  const strings = translations[language];
  document.documentElement.lang = language;
  document.title = strings.pageTitle;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (strings[key]) {
      element.textContent = strings[key];
    }
  });

  document.querySelectorAll("[data-i18n-html]").forEach((element) => {
    const key = element.dataset.i18nHtml;
    if (strings[key]) {
      element.innerHTML = strings[key];
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (strings[key]) {
      element.placeholder = strings[key];
    }
  });

  document.querySelectorAll(".language-button").forEach((button) => {
    const isActive = button.dataset.language === language;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  document.querySelector(".brand").setAttribute("aria-label", language === "es" ? "Inicio de Uprc" : "Uprc home");
  document.querySelector(".language-switch").setAttribute(
    "aria-label",
    language === "es" ? "Idioma" : "Language",
  );

  try {
    localStorage.setItem("uprc-language", language);
  } catch {
    // The language switch still works when browser storage is unavailable.
  }

  onLanguageChange(language);
}

export function getSavedLanguage() {
  try {
    const language = localStorage.getItem("uprc-language");
    return language === "en" || language === "es" ? language : "en";
  } catch {
    return "en";
  }
}

export function initializeLanguage(onLanguageChange) {
  document.querySelectorAll(".language-button").forEach((button) => {
    button.addEventListener("click", () => {
      applyLanguage(button.dataset.language, onLanguageChange);
    });
  });

  applyLanguage(getSavedLanguage(), onLanguageChange);
}
