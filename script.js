const content = document.getElementById("content");
const status = document.getElementById("status");
const voiceBtn = document.getElementById("voiceBtn");
const voiceStatus = document.getElementById("voiceStatus");

/* --- Formatting Logic --- */
function formatDoc(cmd, value = null) {
  if (value) {
    document.execCommand(cmd, false, value);
  } else {
    document.execCommand(cmd);
  }
  content.focus(); // Keep focus on editor
}

function addLink() {
  const url = prompt("Enter URL:");
  if (url) formatDoc("createLink", url);
}

function addImage() {
  const url = prompt("Enter Image URL:");
  if (url) {
      formatDoc("insertImage", url);
  }
}

/* --- File Operations --- */
function newFile() {
  if (content.innerText.trim().length > 0) {
      if(confirm("Start new file? Unsaved text will be lost.")) {
          content.innerHTML = "";
          document.getElementById("fileName").value = "Untitled";
          updateStats();
      }
  }
}

function saveTxt() {
  const fileName = document.getElementById("fileName").value || "document";
  const blob = new Blob([content.innerText], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${fileName}.txt`;
  a.click();
}

function printDoc() {
    window.print();
}

/* --- Dark Mode --- */
function toggleTheme() {
    const body = document.body;
    if (body.getAttribute("data-theme") === "dark") {
        body.removeAttribute("data-theme");
        localStorage.setItem("theme", "light");
    } else {
        body.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
    }
}
if (localStorage.getItem("theme") === "dark") {
    document.body.setAttribute("data-theme", "dark");
}

/* --- Voice to Text --- */
let recognition;
let isListening = false;

if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  recognition.onstart = () => {
    isListening = true;
    voiceBtn.classList.add("recording");
    voiceStatus.style.display = "block";
  };

  recognition.onend = () => {
    isListening = false;
    voiceBtn.classList.remove("recording");
    voiceStatus.style.display = "none";
  };

  recognition.onresult = (event) => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    insertAtCaret(transcript.trim() + " ");
  };

  recognition.onerror = (event) => {
      console.error("Voice Error:", event.error);
      stopVoice();
      if(event.error === 'not-allowed') {
          alert("Microphone blocked. Check your browser permissions.");
      }
  };
} else {
  voiceBtn.style.display = "none";
}

function toggleVoice() {
  if (!recognition) return;
  isListening ? stopVoice() : recognition.start();
}

function stopVoice() {
    if(recognition) recognition.stop();
    isListening = false;
    voiceBtn.classList.remove("recording");
    voiceStatus.style.display = "none";
}

function insertAtCaret(text) {
    const sel = window.getSelection();
    if (sel.rangeCount) {
        let range = sel.getRangeAt(0);
        range.deleteContents();
        let textNode = document.createTextNode(text);
        range.insertNode(textNode);
        range.setStartAfter(textNode);
        range.setEndAfter(textNode); 
        sel.removeAllRanges();
        sel.addRange(range);
    } else {
        content.innerText += text;
    }
    updateStats();
}

/* --- Smart Polish --- */
const replacements = {
    "teh": "the", "dont": "don't", "cant": "can't", "im": "I'm", "i": "I",
    "monday": "Monday", "tuesday": "Tuesday", "wednesday": "Wednesday",
    "thursday": "Thursday", "friday": "Friday", "saturday": "Saturday", "sunday": "Sunday"
};

function smartPolish() {
    let text = content.innerText;
    for (const [key, value] of Object.entries(replacements)) {
        const regex = new RegExp(`\\b${key}\\b`, "gi");
        text = text.replace(regex, value);
    }
    text = text.replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase());
    text = text.replace(/\s+/g, " ");
    content.innerText = text;
    updateStats();
}

/* --- Stats Tracker --- */
content.addEventListener("input", updateStats);

function updateStats() {
  const text = content.innerText.trim();
  const words = text ? text.split(/\s+/).length : 0;
  status.innerText = `Words: ${words} | Characters: ${text.length}`;
}