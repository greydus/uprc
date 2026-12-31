"use strict";

const CURP_ALPHABET = "0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
const RFC_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const PARTICLES = new Set(["DA", "DAS", "DE", "DEL", "DER", "DI", "DIE", "DD", "EL", "LA", "LOS", "LAS", "LE", "LES", "MAC", "MC", "VAN", "VON", "Y"]);
const GIVEN_NAME_EXCEPTIONS = new Set(["JOSE", "MARIA"]);
const VOWELS = "AEIOU";

function normalizeName(value) {
  return String(value || "")
    .replace(/ñ/gi, "X")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z\s]/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function meaningfulParts(value) {
  return normalizeName(value).split(" ").filter((part) => part && !PARTICLES.has(part));
}

function innerVowel(value) {
  return value.slice(1).split("").find((letter) => VOWELS.includes(letter)) || "X";
}

function innerConsonant(value) {
  return value.slice(1).split("").find((letter) => !VOWELS.includes(letter)) || "X";
}

function primaryGivenName(value) {
  const names = meaningfulParts(value);
  return GIVEN_NAME_EXCEPTIONS.has(names[0]) && names.length > 1 ? names[1] : names[0];
}

function checksum(code) {
  const weightedTotal = [...code].reduce((total, character, index) => {
    return total + CURP_ALPHABET.indexOf(character) * (18 - index);
  }, 0);

  return String((10 - (weightedTotal % 10)) % 10);
}

function initialLetters(givenNames, firstSurname, secondSurname) {
  const surnames = meaningfulParts(firstSurname);
  const otherSurnames = meaningfulParts(secondSurname);
  const givenName = primaryGivenName(givenNames);

  if (!givenName || !surnames[0]) {
    return null;
  }

  return [
    surnames[0][0],
    innerVowel(surnames[0]),
    otherSurnames[0]?.[0] || "X",
    givenName[0],
  ].join("");
}

function validateValues(values, format) {
  const givenNames = String(values?.givenNames || "").trim();
  const firstSurname = String(values?.firstSurname || "").trim();
  const secondSurname = String(values?.secondSurname || "").trim();
  const birthDate = String(values?.birthDate || "").trim();
  const sex = String(values?.sex || "").trim();
  const state = String(values?.state || "").trim();

  if (!["curp", "rfc"].includes(format)) {
    throw new Error("Select a valid code format.");
  }
  if (!givenNames || !firstSurname) {
    throw new Error("Enter at least one valid given name and first surname.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    throw new Error("Enter a valid date of birth.");
  }
  if (format === "curp") {
    if (!["H", "M", "X"].includes(sex)) {
      throw new Error("Select a valid sex.");
    }
    if (!/^[A-Z]{2}$/.test(state)) {
      throw new Error("Select a valid place of birth.");
    }
  }

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  if (birthDate > localToday) {
    throw new Error("Date of birth cannot be in the future.");
  }

  return { givenNames, firstSurname, secondSurname, birthDate, sex, state };
}

function generateCode(rawValues) {
  const format = rawValues?.format || "curp";
  const values = validateValues(rawValues, format);
  const nameCode = initialLetters(values.givenNames, values.firstSurname, values.secondSurname);
  if (!nameCode) {
    throw new Error("Enter at least one valid given name and first surname.");
  }

  const [year, month, day] = values.birthDate.split("-");
  if (format === "rfc") {
    const dateCode = `${year.slice(-2)}${month}${day}`;
    const nameSeed = normalizeName(`${values.firstSurname} ${values.secondSurname} ${values.givenNames}`);
    const seed = `${nameSeed}${dateCode}`;
    const homoclaveValue = [...seed].reduce((total, character, index) => {
      return (total * 31 + character.charCodeAt(0) * (index + 1)) % (RFC_ALPHABET.length ** 2);
    }, 0);
    const homoclave = `${RFC_ALPHABET[Math.floor(homoclaveValue / RFC_ALPHABET.length)]}${RFC_ALPHABET[homoclaveValue % RFC_ALPHABET.length]}`;
    const firstTwelve = `${nameCode}${dateCode}${homoclave}`;
    const checkDigit = String([...firstTwelve].reduce((total, character, index) => {
      return total + RFC_ALPHABET.indexOf(character) * (index + 1);
    }, 0) % 10);
    return `${firstTwelve}${checkDigit}`;
  }

  const firstSurname = meaningfulParts(values.firstSurname)[0];
  const secondSurname = meaningfulParts(values.secondSurname)[0];
  const givenName = primaryGivenName(values.givenNames);
  const century = Number(year) < 2000 ? "0" : "A";

  const firstSeventeen = [
    nameCode,
    year.slice(-2),
    month,
    day,
    values.sex,
    values.state,
    innerConsonant(firstSurname || ""),
    innerConsonant(secondSurname || ""),
    innerConsonant(givenName || ""),
    century,
  ].join("");

  return `${firstSeventeen}${checksum(firstSeventeen)}`;
}

module.exports = { generateCode, normalizeName };
