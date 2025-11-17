// ========================
// DARK MODE TOGGLE
// ========================
const themeToggleBtn = document.getElementById("themeToggle");

function applyStoredTheme() {
  const stored = localStorage.getItem("ct_theme");
  if (stored === "dark") {
    document.body.classList.add("dark");
    themeToggleBtn.textContent = "☀️";
  } else {
    document.body.classList.remove("dark");
    themeToggleBtn.textContent = "🌙";
  }
}

themeToggleBtn.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("ct_theme", isDark ? "dark" : "light");
  themeToggleBtn.textContent = isDark ? "☀️" : "🌙";
});

applyStoredTheme();


// ========================
// AMAZON POLLY TTS BACKEND
// ========================

// 🔥 Replace with your real API Gateway endpoint:
const POLLY_API_ENDPOINT = "https://wdvwf25gci.execute-api.us-east-2.amazonaws.com/tts";

// DOM elements
const textInput = document.getElementById("text-input");
const charCount = document.getElementById("charCount");
const pollyVoiceSelect = document.getElementById("pollyVoiceSelect");

const speakBtn = document.getElementById("speakBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const stopBtn = document.getElementById("stopBtn");

const audioEl = document.getElementById("ttsAudio");
const downloadLink = document.getElementById("downloadLink");


// ========================
// CHARACTER COUNTER
// ========================
textInput.addEventListener("input", () => {
  charCount.textContent = textInput.value.length.toString();
});


// ========================
// Base64 → Blob URL Helper
// ========================
function base64ToAudioUrl(base64) {
  const byteString = atob(base64);
  const bytes = new Uint8Array(byteString.length);

  for (let i = 0; i < byteString.length; i++) {
    bytes[i] = byteString.charCodeAt(i);
  }

  const blob = new Blob([bytes], { type: "audio/mpeg" });
  return URL.createObjectURL(blob);
}


// ========================
// GENERATE SPEECH (POLLY)
// ========================
async function generateAndPlayWithPolly() {
  const text = textInput.value.trim();
  const voiceId = pollyVoiceSelect.value || "Joanna";

  if (!text) {
    alert("Please enter text before generating speech.");
    return;
  }

  // Disable button while processing
  speakBtn.disabled = true;
  speakBtn.textContent = "Generating...";

  try {
    const response = await fetch(POLLY_API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voiceId })
    });

    if (!response.ok) {
      console.error("API error:", await response.text());
      alert("Error from the TTS backend. Check the console.");
      return;
    }

    const data = await response.json();
    const audioBase64 = data.audioBase64;

    if (!audioBase64) {
      alert("No audio returned from the backend.");
      return;
    }

    // Convert to playable URL
    const audioUrl = base64ToAudioUrl(audioBase64);

    // Update audio player
    audioEl.src = audioUrl;
    audioEl.style.display = "block";
    audioEl.play();

    // Download link
    downloadLink.href = audioUrl;
    downloadLink.style.display = "inline-flex";
    downloadLink.download = "cloud-tech-tts.mp3";

  } catch (error) {
    console.error("Polly API error:", error);
    alert("Error connecting to the TTS backend.");
  } finally {
    speakBtn.disabled = false;
    speakBtn.textContent = "Generate & Play";
  }
}

// Bind to button
speakBtn.addEventListener("click", generateAndPlayWithPolly);


// ========================
// Audio Controls
// ========================
pauseBtn.addEventListener("click", () => {
  if (audioEl.src) audioEl.pause();
});

resumeBtn.addEventListener("click", () => {
  if (audioEl.src) audioEl.play();
});

stopBtn.addEventListener("click", () => {
  if (audioEl.src) {
    audioEl.pause();
    audioEl.currentTime = 0;
  }
});
