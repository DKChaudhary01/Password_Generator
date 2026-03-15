const passwordOutput = document.getElementById("password-output");
const copyButton = document.getElementById("copy-btn");
const statusMessage = document.getElementById("status-message");
const form = document.getElementById("generator-form");
const lengthRange = document.getElementById("length-range");
const lengthNumber = document.getElementById("length-number");
const lengthValue = document.getElementById("length-value");

const charsetConfig = [
  {
    element: document.getElementById("uppercase"),
    characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  },
  {
    element: document.getElementById("lowercase"),
    characters: "abcdefghijklmnopqrstuvwxyz"
  },
  {
    element: document.getElementById("numbers"),
    characters: "0123456789"
  },
  {
    element: document.getElementById("symbols"),
    characters: "!@#$%^&*()_+-={}[]|:;<>,.?/"
  }
];

function clampLength(value) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    return 12;
  }

  return Math.min(20, Math.max(8, parsed));
}

function syncLengthInputs(nextValue) {
  const safeValue = clampLength(nextValue);
  lengthRange.value = safeValue;
  lengthNumber.value = safeValue;
  lengthValue.textContent = String(safeValue);
}

function getRandomInt(max) {
  if (max <= 0) {
    return 0;
  }

  return Math.floor(Math.random() * max);
}

function shuffleCharacters(characters) {
  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swapIndex = getRandomInt(index + 1);
    [characters[index], characters[swapIndex]] = [characters[swapIndex], characters[index]];
  }

  return characters;
}

function getSelectedCharsets() {
  return charsetConfig.filter((item) => item.element.checked);
}

function buildPassword(length) {
  const selectedCharsets = getSelectedCharsets();

  if (selectedCharsets.length === 0) {
    throw new Error("Select at least one character type.");
  }

  const passwordCharacters = [];
  let combinedCharacters = "";

  selectedCharsets.forEach(({ characters }) => {
    combinedCharacters += characters;
    passwordCharacters.push(characters[getRandomInt(characters.length)]);
  });

  while (passwordCharacters.length < length) {
    passwordCharacters.push(
      combinedCharacters[getRandomInt(combinedCharacters.length)]
    );
  }

  return shuffleCharacters(passwordCharacters).join("");
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#fda4af" : "";
}

function generatePassword() {
  const length = clampLength(lengthRange.value);
  syncLengthInputs(length);

  try {
    const password = buildPassword(length);
    passwordOutput.value = password;
    setStatus("Password generated successfully.");
  } catch (error) {
    passwordOutput.value = "";
    setStatus(error.message, true);
  }
}

async function copyPassword() {
  const password = passwordOutput.value;

  if (!password) {
    setStatus("Generate a password before copying.", true);
    return;
  }

  try {
    await navigator.clipboard.writeText(password);
    setStatus("Password copied to clipboard.");
  } catch (error) {
    passwordOutput.focus();
    passwordOutput.select();
    setStatus("Clipboard copy failed. Select and copy the password manually.", true);
  }
}

lengthRange.addEventListener("input", (event) => {
  syncLengthInputs(event.target.value);
});

lengthNumber.addEventListener("input", (event) => {
  syncLengthInputs(event.target.value);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  generatePassword();
});

copyButton.addEventListener("click", () => {
  void copyPassword();
});

syncLengthInputs(lengthRange.value);
generatePassword();
