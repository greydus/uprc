import { initializeCodeForm } from "./client/code-form.js";
import { initializeLanguage } from "./client/language.js";

const codeForm = initializeCodeForm();
initializeLanguage(codeForm.setLanguage);
