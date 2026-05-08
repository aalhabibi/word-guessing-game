const words = [
  "JOKE", "RICH", "FAIR", "DEAR", "ZOOM", "KEYS", "FROG", "VAST", "TIDE", "JUMP",
  "PONY", "ECHO", "GIFT", "YAWN", "LION", "ZERO", "FUEL", "MINT", "SOFT", "HELP",
  "FIRM", "QUAD", "WARM", "GLOW", "BOLD", "TREE", "BARK", "KICK", "MOON", "NEST",
  "PARK", "VIBE", "DARK", "JOIN", "LAZY", "FUNK", "WIND", "RAFT", "GAME", "ROSE",
  "VEIL", "KISS", "LOVE", "NICE", "QUAD", "YEAR", "ZONE", "WILD", "HOME", "LAMP",
];

const hints = [
  "Something funny", "Wealthy", "Just", "Precious", "Zoom in", "Opens doors", "Amphibian", "Extensive", "Ocean movement", "Leap",
  "Small horse", "Sound reflection", "Present", "Tired stretch", "Big cat", "Nothing", "Energy source", "Fresh herb", "Gentle", "Assistance",
  "Stable", "Four-wheel drive", "Warm temperature", "Soft light", "Brave", "Woody plant", "Dog sound", "Strike with foot", "Celestial body", "Bird's home",
  "Public garden", "Atmosphere", "Dim light", "Come together", "Indolent", "Music genre", "Moving air", "Small boat", "Plaything", "Flower",
  "Thin covering", "Affectionate touch", "Romantic feeling", "Pleasant", "Four-wheel drive", "Annual period", "Area", "Untamed", "Residence", "Illumination",
];

const guessButton = document.getElementById("guess-button");
const resetButton = document.getElementById("reset-button");
const guessTextbox = document.getElementById("guess-textbox");
const gameStatus = document.getElementById("game-status");
const remainingChancesValue = document.getElementById("remaining-chances-value");
const wrongLettersContainer = document.getElementById("wrong-letters-container");
const wrongLettersDiv = document.getElementById("wrong-letters");

let gameOver = false;
let guessedLetters = 0;
let chances = 5;
let wordIndex = 0;
let word = "";
let hint = "";
let wrongLetters = [];

function updateChancesBadge() {
  remainingChancesValue.textContent = chances;
  remainingChancesValue.className = "badge"; // Reset classes
  if (chances >= 4) {
    remainingChancesValue.classList.add("bg-success");
  } else if (chances >= 2) {
    remainingChancesValue.classList.add("bg-warning", "text-dark");
  } else {
    remainingChancesValue.classList.add("bg-danger");
  }
}

function updateWrongLettersUI() {
  if (wrongLetters.length === 0) {
    wrongLettersContainer.style.display = "none";
    wrongLettersDiv.innerHTML = "";
  } else {
    wrongLettersContainer.style.display = "block";
    wrongLettersDiv.innerHTML = "";
    wrongLetters.forEach(letter => {
      const chip = document.createElement("span");
      chip.className = "wrong-chip animate__animated animate__bounceIn";
      chip.textContent = letter;
      wrongLettersDiv.appendChild(chip);
    });
  }
}

function triggerShake(element) {
  element.classList.remove("animate__animated", "animate__shakeX");
  void element.offsetWidth; // trigger reflow
  element.classList.add("animate__animated", "animate__shakeX");
}

function resetGame() {
  chances = 5;
  guessedLetters = 0;
  wrongLetters = [];
  gameOver = false;

  wordIndex = Math.floor(Math.random() * words.length);
  word = words[wordIndex];
  hint = hints[wordIndex];

  document.getElementById("hint").innerHTML = `<span class="fw-bold">Hint:</span> ${hint}`;

  gameStatus.textContent = "Guess The Word!!";
  gameStatus.className = "mb-4 text-muted";

  guessTextbox.value = "";
  guessTextbox.disabled = false;

  for (let i = 1; i <= 4; i++) {
    const letterSpan = document.getElementById(`letter${i}`);
    letterSpan.textContent = "";
    letterSpan.className = "letter shadow-sm"; // reset classes
  }

  updateChancesBadge();
  updateWrongLettersUI();
}

function win() {
  gameOver = true;
  guessTextbox.disabled = true;
  gameStatus.textContent = "Congrats! You guessed it!";
  gameStatus.className = "mb-4 text-success animate__animated animate__tada";

  // Confetti effect
  if (typeof confetti === "function") {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }
}

function lose() {
  gameOver = true;
  guessTextbox.disabled = true;
  gameStatus.textContent = "You ran out of chances :(";
  gameStatus.className = "mb-4 text-danger animate__animated animate__headShake";

  // Reveal remaining letters
  for (let i = 0; i < word.length; i++) {
    const letterSpan = document.getElementById(`letter${i + 1}`);
    if (!letterSpan.textContent) {
      letterSpan.textContent = word[i];
      letterSpan.classList.add("missed");
    }
  }
}

function checkGuess() {
  if (gameOver) return;

  let guess = guessTextbox.value.toUpperCase();

  if (guess.length !== 1 && guess.length !== 4) {
    gameStatus.textContent = "Enter a single letter or a full 4-letter word.";
    gameStatus.classList.remove("text-muted");
    gameStatus.classList.add("text-warning");
    triggerShake(guessTextbox);
    return;
  }

  for (let i = 0; i < guess.length; i++) {
    if (!/^[A-Z]$/.test(guess[i])) {
      gameStatus.textContent = "Please use English letters only.";
      gameStatus.classList.remove("text-muted");
      gameStatus.classList.add("text-warning");
      triggerShake(guessTextbox);
      return;
    }
  }

  // Restore default status
  gameStatus.textContent = "Keep going!";
  gameStatus.className = "mb-4 text-muted";

  chances--;

  for (let i = 0; i < guess.length; i++) {
    let found = false;
    let currentLetter = guess[i];

    for (let j = 0; j < word.length; j++) {
      if (currentLetter === word[j]) {
        found = true;
        const letterSpan = document.getElementById(`letter${j + 1}`);
        if (letterSpan.textContent !== word[j]) {
          letterSpan.textContent = word[j];
          letterSpan.classList.add("filled", "correct");
          guessedLetters++;
        }
      }
    }

    if (!found && !wrongLetters.includes(currentLetter)) {
      wrongLetters.push(currentLetter);
    }

    // Reward for correctly guessing a single letter
    if (found && guess.length === 1) {
      chances++;
    }
  }

  guessTextbox.value = "";

  if (guess.length === 4 && guessedLetters === 4 && chances < 5) {
     // Because guessing the whole word correctly costs a chance initially, we can optionally give it back.
     // Not modifying original logic too much: chances dropped by 1, but win condition triggers.
  }

  updateChancesBadge();
  updateWrongLettersUI();

  if (guessedLetters === 4) {
    win();
  } else if (chances <= 0) {
    lose();
  }
}

resetButton.addEventListener("click", resetGame);

guessButton.addEventListener("click", checkGuess);

guessTextbox.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    checkGuess();
  }
});

// Input field auto-uppercase visual feel (it will be uppercased in logic anyway)
guessTextbox.addEventListener("input", function() {
  this.value = this.value.toUpperCase();
});

// Initialize game on load
resetGame();