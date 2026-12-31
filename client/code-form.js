import { requestCode } from "./code-api.js";
import { translations } from "./translations.js";

export function readFormValues(form) {
  const data = new FormData(form);
  return {
    givenNames: String(data.get("givenNames") || ""),
    firstSurname: String(data.get("firstSurname") || ""),
    secondSurname: String(data.get("secondSurname") || ""),
    birthDate: String(data.get("birthDate") || ""),
    format: String(data.get("format") || "curp"),
    sex: String(data.get("sex") || ""),
    state: String(data.get("state") || "").trim(),
  };
}

export function setBirthDateMaximum(input) {
  const today = new Date();
  input.max = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function initializeCodeForm() {
  const form = document.querySelector("#curp-form");
  const codeDisplay = document.querySelector("#code-display");
  const resultHint = document.querySelector("#result-hint");
  const errorMessage = document.querySelector("#form-error");
  const copyButton = document.querySelector("#copy-button");
  const birthDateInput = document.querySelector("#birth-date");
  const resultCaption = document.querySelector("#result-caption");
  const formatIndicator = document.querySelector("#format-indicator");
  const formatLength = document.querySelector("#format-length");
  const curpOnlyFields = document.querySelectorAll(".curp-only-field");
  const detailColumns = document.querySelector(".detail-columns");
  let generatedCode = "";
  let currentLanguage = "en";

  function resetResult() {
    generatedCode = "";
    const isCurp = new FormData(form).get("format") === "curp";
    codeDisplay.textContent = "•".repeat(isCurp ? 18 : 13);
    codeDisplay.classList.remove("is-generated");
    resultHint.textContent = translations[currentLanguage].fillDetails;
    copyButton.disabled = true;
  }

  function updateFormat() {
    const format = new FormData(form).get("format");
    const isCurp = format === "curp";
    detailColumns.classList.toggle("rfc-format", !isCurp);
    curpOnlyFields.forEach((field) => {
      field.hidden = !isCurp;
      field.querySelectorAll("select").forEach((select) => {
        select.required = isCurp;
      });
    });
    resultCaption.textContent = translations[currentLanguage][isCurp ? "curpCaption" : "rfcCaption"];
    formatIndicator.textContent = translations[currentLanguage][isCurp ? "curpFormat" : "rfcFormat"];
    formatLength.textContent = translations[currentLanguage][isCurp ? "18characters" : "13characters"];
    resetResult();
    errorMessage.textContent = "";
  }

  function setLanguage(language) {
    currentLanguage = language;
    updateFormat();
  }

  setBirthDateMaximum(birthDateInput);
  form.querySelectorAll('input[name="format"]').forEach((input) => {
    input.addEventListener("change", updateFormat);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorMessage.textContent = "";
    resetResult();

    if (!form.reportValidity()) {
      return;
    }

    const values = readFormValues(form);
    if (values.birthDate > birthDateInput.max) {
      errorMessage.textContent = translations[currentLanguage].futureDate;
      birthDateInput.focus();
      return;
    }

    try {
      const code = await requestCode(values, translations[currentLanguage].unableGenerate);
      generatedCode = code;
      codeDisplay.textContent = code;
      codeDisplay.classList.add("is-generated");
      resultHint.textContent = translations[currentLanguage].generatedHint;
      copyButton.disabled = false;
    } catch (error) {
      errorMessage.textContent = error.message || translations[currentLanguage].unableServer;
      copyButton.disabled = true;
    }
  });

  copyButton.addEventListener("click", async () => {
    if (copyButton.disabled || !generatedCode) {
      return;
    }

    try {
      await navigator.clipboard.writeText(generatedCode);
      copyButton.innerHTML = `<span aria-hidden="true">✓</span> ${translations[currentLanguage].copied}`;
      window.setTimeout(() => {
        copyButton.innerHTML = `<span aria-hidden="true">▢</span> ${translations[currentLanguage].copyCode}`;
      }, 1400);
    } catch {
      errorMessage.textContent = translations[currentLanguage].clipboardBlocked;
    }
  });

  return { setLanguage };
}
