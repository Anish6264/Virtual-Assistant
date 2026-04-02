(() => {
  "use strict";

  /*********************************
   * ELEMENTS FROM index.html
   *********************************/
  const btn = document.querySelector("#btn");
  const btnText = document.querySelector("#btn-text");
  const voiceGif = document.querySelector("#voice");
  const nameEl = document.querySelector("#name");
  const logoEl = document.querySelector("#logo");

  const assistantToggle = document.querySelector("#assistantToggle");
  const maleLabel = document.querySelector("#maleLabel");
  const femaleLabel = document.querySelector("#femaleLabel");
  const themeToggle = document.querySelector("#themeToggle");
  const wakeBtn = document.querySelector("#wakeBtn");

  const statusEl = document.querySelector("#status");
  const commandPreview = document.querySelector("#commandPreview");

  const chatHistory = document.querySelector("#chatHistory");
  const clearHistoryBtn = document.querySelector("#clearHistory");

  const noteInput = document.querySelector("#noteInput");
  const saveNoteBtn = document.querySelector("#saveNote");

  const todoInput = document.querySelector("#todoInput");
  const addTodoBtn = document.querySelector("#addTodoBtn");
  const todoList = document.querySelector("#todoList");

  const reminderText = document.querySelector("#reminderText");
  const reminderValue = document.querySelector("#reminderValue");
  const reminderUnit = document.querySelector("#reminderUnit");
  const addReminderBtn = document.querySelector("#addReminderBtn");
  const reminderList = document.querySelector("#reminderList");

  const weatherInput = document.querySelector("#weatherInput");
  const weatherBtn = document.querySelector("#weatherBtn");
  const weatherResult = document.querySelector("#weatherResult");

  const calcInput = document.querySelector("#calcInput");
  const calcBtn = document.querySelector("#calcBtn");
  const calcClear = document.querySelector("#calcClear");
  const calcResult = document.querySelector("#calcResult");

  const chips = document.querySelectorAll(".chip");

  if (
    !btn ||
    !btnText ||
    !voiceGif ||
    !nameEl ||
    !logoEl ||
    !assistantToggle ||
    !maleLabel ||
    !femaleLabel ||
    !themeToggle ||
    !wakeBtn ||
    !statusEl ||
    !commandPreview
  ) {
    console.error("Required HTML elements are missing.");
    return;
  }

  /*********************************
   * STORAGE
   *********************************/
  const STORAGE_KEYS = {
    assistantMode: "assistant_mode_v4",
    theme: "assistant_theme_v4",
    notes: "assistant_notes_v4",
    todos: "assistant_todos_v4",
    chat: "assistant_chat_v4",
    reminders: "assistant_reminders_v4",
    wakeWord: "assistant_wakeword_v4",
  };

  /*********************************
   * ASSISTANTS
   *********************************/
  const ASSISTANTS = {
    female: {
      displayName: "Emma",
      logo: "logo-female.jpg",
      pitch: 1.08,
      voiceKeywords: ["zira", "samantha", "google uk english female", "female"],
    },
    male: {
      displayName: "Anish",
      logo: "logo-male.jpg",
      pitch: 0.95,
      voiceKeywords: [
        "david",
        "mark",
        "google uk english male",
        "male",
        "alex",
      ],
    },
  };

  const REPLIES = {
    opening: [
      "Certainly. Opening",
      "Right away. Opening",
      "Understood. Launching",
      "Affirmative. Opening",
    ],
    search: [
      "Searching for",
      "Looking that up now",
      "Let me search for",
      "Working on that search for",
    ],
    added: [
      "Done. Added",
      "Confirmed. Added",
      "Task recorded",
      "Completed. Added",
    ],
    saved: [
      "Saved successfully.",
      "Done. Saved.",
      "Confirmed. Saved.",
      "Your data has been saved.",
    ],
    thanks: [
      "Always happy to help.",
      "You're welcome.",
      "Anytime.",
      "At your service.",
    ],
    greeting: [
      "Systems online.",
      "At your service.",
      "Ready for your command.",
      "All systems operational.",
    ],
  };

  const SITE_MAP = {
    youtube: "https://www.youtube.com",
    "you tube": "https://www.youtube.com",
    google: "https://www.google.com",
    facebook: "https://www.facebook.com",
    "face book": "https://www.facebook.com",
    instagram: "https://www.instagram.com",
    insta: "https://www.instagram.com",
    whatsapp: "https://web.whatsapp.com",
    linkedin: "https://www.linkedin.com",
    github: "https://github.com",
    gmail: "https://mail.google.com",
    maps: "https://maps.google.com",
    "google maps": "https://maps.google.com",
    chatgpt: "https://chat.openai.com",
    netflix: "https://www.netflix.com",
    amazon: "https://www.amazon.in",
    flipkart: "https://www.flipkart.com",
    spotify: "https://open.spotify.com",
    reddit: "https://www.reddit.com",
    telegram: "https://web.telegram.org",
    stackoverflow: "https://stackoverflow.com",
    "stack overflow": "https://stackoverflow.com",
    leetcode: "https://leetcode.com",
    codeforces: "https://codeforces.com",
    geeksforgeeks: "https://www.geeksforgeeks.org",
    "geeks for geeks": "https://www.geeksforgeeks.org",
    drive: "https://drive.google.com",
    "google drive": "https://drive.google.com",
    calendar: "https://calendar.google.com",
    docs: "https://docs.google.com",
    canva: "https://www.canva.com",
  };

  const FILLER_PHRASES = [
    "can you",
    "could you",
    "would you",
    "please",
    "for me",
    "tell me",
    "do you know",
    "i want to know",
    "may you",
    "kindly",
    "hey",
    "hello",
    "hi",
  ];

  /*********************************
   * STATE
   *********************************/
  let currentMode =
    localStorage.getItem(STORAGE_KEYS.assistantMode) || "female";
  let wakeWordRequired = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.wakeWord) ?? "true",
  );

  let voices = [];
  let recognition = null;
  let isListening = false;
  let isSpeaking = false;
  let hasGreeted = false;

  /*********************************
   * INIT
   *********************************/
  restoreTheme();
  updateAssistantUI();
  loadVoices();
  loadChatHistory();
  loadNotes();
  loadTodos();
  loadReminders();
  renderWakeWordLabel();
  setSystemStatus("SYSTEM READY");

  window.speechSynthesis.onvoiceschanged = loadVoices;

  /*********************************
   * SPEECH RECOGNITION
   *********************************/
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListeningState(true);
    };

    recognition.onend = () => {
      setListeningState(false);
    };

    recognition.onerror = (event) => {
      setListeningState(false);

      if (event.error === "not-allowed") {
        respond(
          "Microphone permission is blocked. Please allow microphone access.",
        );
      } else if (event.error === "no-speech") {
        respond("I could not hear anything. Please try again.");
      } else if (event.error === "audio-capture") {
        respond("I could not access your microphone.");
      } else {
        respond("There was a speech recognition error. Please try again.");
      }
    };

    recognition.onresult = (event) => {
      const transcript = event.results[event.resultIndex][0].transcript.trim();
      addChatMessage("user", transcript);
      commandPreview.textContent = `Heard: ${transcript}`;
      btnText.textContent = transcript;
      processVoiceInput(transcript);
    };
  } else {
    setSystemStatus("VOICE RECOGNITION UNSUPPORTED");
  }

  /*********************************
   * EVENT LISTENERS
   *********************************/
  btn.addEventListener("click", () => {
    if (!hasGreeted) {
      hasGreeted = true;
      wishMe(() => {
        setTimeout(() => startRecognition(), 450);
      });
      return;
    }
    startRecognition();
  });

  assistantToggle.addEventListener("change", () => {
    currentMode = assistantToggle.checked ? "female" : "male";
    localStorage.setItem(STORAGE_KEYS.assistantMode, currentMode);
    updateAssistantUI();
    renderWakeWordLabel();
    respond(`Assistant switched. I am now ${getAssistant().displayName}.`);
  });

  themeToggle.addEventListener("click", toggleTheme);

  wakeBtn.addEventListener("click", () => {
    wakeWordRequired = !wakeWordRequired;
    localStorage.setItem(
      STORAGE_KEYS.wakeWord,
      JSON.stringify(wakeWordRequired),
    );
    renderWakeWordLabel();
    updateCommandChips();
    respond(
      wakeWordRequired
        ? `Wake word enabled. Say ${getAssistant().displayName} before each command.`
        : "Wake word disabled.",
    );
  });

  if (saveNoteBtn) {
    saveNoteBtn.addEventListener("click", () => {
      saveNotes();
      respond(randomReply(REPLIES.saved));
    });
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.chat);
      chatHistory.innerHTML = "";
      respond("Conversation history cleared.");
    });
  }

  if (addTodoBtn) {
    addTodoBtn.addEventListener("click", () => {
      const text = todoInput.value.trim();
      if (!text) {
        respond("Please enter a task first.");
        return;
      }
      addTodo(text);
      todoInput.value = "";
      respond(`${randomReply(REPLIES.added)} ${text}.`);
    });
  }

  if (todoInput) {
    todoInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addTodoBtn.click();
      }
    });
  }

  if (addReminderBtn) {
    addReminderBtn.addEventListener("click", createReminderFromInputs);
  }

  if (weatherBtn) {
    weatherBtn.addEventListener("click", async () => {
      const city = weatherInput.value.trim();
      if (!city) {
        respond("Please enter a city name.");
        return;
      }
      await handleWeather(city);
    });
  }

  if (weatherInput) {
    weatherInput.addEventListener("keydown", async (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        weatherBtn.click();
      }
    });
  }

  if (calcBtn) {
    calcBtn.addEventListener("click", () => runCalculator(calcInput.value));
  }

  if (calcClear) {
    calcClear.addEventListener("click", () => {
      calcInput.value = "";
      calcResult.textContent = "Result: --";
    });
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const text = chip.textContent.trim();
      addChatMessage("user", text);
      processVoiceInput(text);
    });
  });

  /*********************************
   * UI HELPERS
   *********************************/
  function getAssistant() {
    return ASSISTANTS[currentMode];
  }

  function updateAssistantUI() {
    const assistant = getAssistant();
    nameEl.textContent = assistant.displayName;
    logoEl.src = assistant.logo;
    assistantToggle.checked = currentMode === "female";

    maleLabel.classList.toggle("active", currentMode === "male");
    femaleLabel.classList.toggle("active", currentMode === "female");

    updateCommandChips();
  }

  function updateCommandChips() {
    const name = getAssistant().displayName;
    const texts = [
      `${name} what is the time`,
      `${name} open youtube`,
      `${name} open instagram`,
      `${name} weather in Bhopal`,
      `${name} add task buy milk`,
      `${name} remind me in 2 minutes to drink water`,
      `${name} switch to ${currentMode === "female" ? "male" : "female"}`,
      `${name} ${wakeWordRequired ? "disable" : "enable"} wake word`,
    ];

    chips.forEach((chip, index) => {
      if (texts[index]) chip.textContent = texts[index];
    });
  }

  function setSystemStatus(text) {
    statusEl.textContent = text;
  }

  function setListeningState(listening) {
    isListening = listening;

    if (listening) {
      btn.classList.add("listening");
      btnText.textContent = "LISTENING...";
      setSystemStatus("LISTENING...");
      commandPreview.textContent = "Listening...";
      voiceGif.style.display = "block";
    } else {
      btn.classList.remove("listening");
      btnText.textContent = "ACTIVATE ASSISTANT";
      if (!isSpeaking) {
        setSystemStatus("SYSTEM READY");
        voiceGif.style.display = "none";
      }
    }
  }

  function renderWakeWordLabel() {
    wakeBtn.textContent = wakeWordRequired
      ? `Wake: ${getAssistant().displayName}`
      : "Wake: Off";
  }

  /*********************************
   * VOICES / SPEAK
   *********************************/
  function loadVoices() {
    voices = window.speechSynthesis.getVoices();
  }

  function chooseVoice() {
    const assistant = getAssistant();

    let selectedVoice = voices.find((voice) =>
      assistant.voiceKeywords.some((keyword) =>
        voice.name.toLowerCase().includes(keyword),
      ),
    );

    if (!selectedVoice) {
      selectedVoice =
        voices.find((voice) => voice.lang.toLowerCase().startsWith("en-in")) ||
        voices.find((voice) => voice.lang.toLowerCase().startsWith("en")) ||
        null;
    }

    return selectedVoice;
  }

  function typeText(targetEl, text, speed = 10) {
    return new Promise((resolve) => {
      targetEl.textContent = "";
      let index = 0;

      function step() {
        if (index < text.length) {
          targetEl.textContent += text.charAt(index);
          index++;
          setTimeout(step, speed);
        } else {
          resolve();
        }
      }

      step();
    });
  }

  async function respond(text, callback) {
    const bubble = addChatMessage("bot", "", true);
    setSystemStatus("PROCESSING...");
    await typeText(bubble, text, 10);

    const history = getStoredArray(STORAGE_KEYS.chat);
    history.push({ type: "bot", text });
    if (history.length > 60) history.shift();
    localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(history));

    speak(text, callback);
  }

  function speak(text, callback) {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = chooseVoice();

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = "en-IN";
    }

    utterance.rate = 1;
    utterance.pitch = getAssistant().pitch;
    utterance.volume = 1;

    utterance.onstart = () => {
      isSpeaking = true;
      voiceGif.style.display = "block";
      setSystemStatus("EXECUTING...");
    };

    utterance.onend = () => {
      isSpeaking = false;
      if (!isListening) {
        voiceGif.style.display = "none";
        setSystemStatus("SYSTEM READY");
      }
      if (typeof callback === "function") callback();
    };

    window.speechSynthesis.speak(utterance);
  }

  function wishMe(callback) {
    const hour = new Date().getHours();
    let greeting = "";

    if (hour >= 4 && hour < 12) {
      greeting = "Good morning.";
    } else if (hour >= 12 && hour < 17) {
      greeting = "Good afternoon.";
    } else {
      greeting = "Good evening.";
    }

    respond(
      `${greeting} ${getAssistant().displayName} online. ${randomReply(REPLIES.greeting)}`,
      callback,
    );
  }

  function startRecognition() {
    if (!recognition) {
      respond(
        "Speech recognition is not supported in this browser. Please use Chrome or Edge.",
      );
      return;
    }

    window.speechSynthesis.cancel();

    try {
      recognition.start();
    } catch (_) {}
  }

  /*********************************
   * CHAT / HISTORY
   *********************************/
  function addChatMessage(type, text, skipSave = false) {
    const div = document.createElement("div");
    div.className = `msg ${type}`;
    div.textContent = text || "";

    chatHistory.appendChild(div);
    chatHistory.scrollTop = chatHistory.scrollHeight;

    if (!skipSave && text) {
      const history = getStoredArray(STORAGE_KEYS.chat);
      history.push({ type, text });
      if (history.length > 60) history.shift();
      localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(history));
    }

    return div;
  }

  function loadChatHistory() {
    const history = getStoredArray(STORAGE_KEYS.chat);
    history.forEach((item) => addChatMessage(item.type, item.text, true));
  }

  /*********************************
   * NOTES
   *********************************/
  function loadNotes() {
    if (noteInput) {
      noteInput.value = localStorage.getItem(STORAGE_KEYS.notes) || "";
    }
  }

  function saveNotes() {
    localStorage.setItem(STORAGE_KEYS.notes, noteInput.value);
    setSystemStatus("NOTES SAVED");
    setTimeout(() => {
      if (!isListening && !isSpeaking) setSystemStatus("SYSTEM READY");
    }, 1000);
  }

  /*********************************
   * TODO
   *********************************/
  function getTodos() {
    return getStoredArray(STORAGE_KEYS.todos);
  }

  function saveTodos(todos) {
    localStorage.setItem(STORAGE_KEYS.todos, JSON.stringify(todos));
    renderTodos();
  }

  function loadTodos() {
    if (todoList) renderTodos();
  }

  function renderTodos() {
    const todos = getTodos();
    todoList.innerHTML = "";

    if (!todos.length) {
      todoList.innerHTML = `<div class="todo-item"><span class="todo-text">No tasks yet.</span></div>`;
      return;
    }

    todos.forEach((todo, index) => {
      const item = document.createElement("div");
      item.className = `todo-item ${todo.done ? "done" : ""}`;
      item.innerHTML = `
        <div>
          <div class="todo-text">${index + 1}. ${escapeHtml(todo.text)}</div>
        </div>
        <div class="todo-actions">
          <button class="mini-btn" data-action="toggle" data-index="${index}">
            ${todo.done ? "Undo" : "Done"}
          </button>
          <button class="mini-btn" data-action="delete" data-index="${index}">
            Delete
          </button>
        </div>
      `;
      todoList.appendChild(item);
    });

    todoList.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.action;
        const index = Number(button.dataset.index);

        if (action === "toggle") toggleTodo(index);
        if (action === "delete") deleteTodo(index);
      });
    });
  }

  function addTodo(text) {
    const todos = getTodos();
    todos.push({
      text,
      done: false,
      createdAt: Date.now(),
    });
    saveTodos(todos);
  }

  function toggleTodo(index) {
    const todos = getTodos();
    if (!todos[index]) return;
    todos[index].done = !todos[index].done;
    saveTodos(todos);
  }

  function deleteTodo(index) {
    const todos = getTodos();
    if (!todos[index]) return;
    const removed = todos.splice(index, 1)[0];
    saveTodos(todos);
    respond(`Deleted task ${removed.text}.`);
  }

  /*********************************
   * REMINDERS
   *********************************/
  function getReminders() {
    return getStoredArray(STORAGE_KEYS.reminders);
  }

  function saveReminders(reminders) {
    localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(reminders));
    renderReminders();
  }

  function loadReminders() {
    const reminders = getReminders();
    const now = Date.now();

    reminders.forEach((reminder) => {
      if (!reminder.done && reminder.triggerAt > now) {
        scheduleReminder(reminder);
      }
    });

    if (reminderList) renderReminders();
  }

  function renderReminders() {
    const reminders = getReminders();
    reminderList.innerHTML = "";

    if (!reminders.length) {
      reminderList.innerHTML = `<div class="reminder-item"><span>No reminders yet.</span></div>`;
      return;
    }

    reminders
      .sort((a, b) => a.triggerAt - b.triggerAt)
      .forEach((reminder) => {
        const item = document.createElement("div");
        const timeLabel = new Date(reminder.triggerAt).toLocaleString();

        item.className = "reminder-item";
        item.innerHTML = `
          <div>
            <div><strong>${escapeHtml(reminder.text)}</strong></div>
            <div style="margin-top:4px; opacity:.8;">
              ${timeLabel} ${reminder.done ? "• Done" : ""}
            </div>
          </div>
          <div class="reminder-actions">
            <button class="mini-btn" data-id="${reminder.id}">Delete</button>
          </div>
        `;
        reminderList.appendChild(item);
      });

    reminderList.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        deleteReminder(button.dataset.id);
      });
    });
  }

  function createReminderFromInputs() {
    const text = reminderText.value.trim();
    const value = Number(reminderValue.value);
    const unit = reminderUnit.value;

    if (!text || !value || value < 1) {
      respond("Please enter valid reminder text and time.");
      return;
    }

    const reminder = {
      id: cryptoRandomId(),
      text,
      triggerAt: Date.now() + durationToMs(value, unit),
      done: false,
    };

    const reminders = getReminders();
    reminders.push(reminder);
    saveReminders(reminders);
    scheduleReminder(reminder);

    reminderText.value = "";
    reminderValue.value = "";

    respond(`Reminder scheduled. ${text}.`);
  }

  function scheduleReminder(reminder) {
    const delay = reminder.triggerAt - Date.now();
    if (delay <= 0) return;

    setTimeout(() => {
      triggerReminder(reminder.id);
    }, delay);
  }

  function triggerReminder(id) {
    const reminders = getReminders();
    const reminder = reminders.find((item) => item.id === id && !item.done);
    if (!reminder) return;

    reminder.done = true;
    saveReminders(reminders);

    if ("Notification" in window) {
      if (Notification.permission === "granted") {
        new Notification("Assistant Reminder", { body: reminder.text });
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((permission) => {
          if (permission === "granted") {
            new Notification("Assistant Reminder", { body: reminder.text });
          }
        });
      }
    }

    respond(`Reminder. ${reminder.text}.`);
  }

  function deleteReminder(id) {
    const reminders = getReminders().filter((item) => item.id !== id);
    saveReminders(reminders);
    respond("Reminder deleted.");
  }

  /*********************************
   * CALCULATOR
   *********************************/
  function runCalculator(expression) {
    const exp = String(expression || "").trim();

    if (!exp) {
      calcResult.textContent = "Result: --";
      respond("Please enter an expression.");
      return;
    }

    try {
      const result = Function(`"use strict"; return (${exp})`)();
      calcResult.textContent = `Result: ${result}`;
      respond(`The result is ${result}.`);
    } catch {
      calcResult.textContent = "Result: Invalid expression";
      respond("Invalid calculation.");
    }
  }

  /*********************************
   * WEATHER
   *********************************/
  async function handleWeather(city) {
    weatherResult.textContent = "Loading weather...";

    try {
      const location = await geocodeCity(city);

      if (!location) {
        weatherResult.textContent = "City not found.";
        respond(`I could not find weather for ${city}.`);
        return;
      }

      const weather = await fetchWeather(location.latitude, location.longitude);

      if (!weather) {
        weatherResult.textContent = "Weather unavailable.";
        respond("I could not fetch weather right now.");
        return;
      }

      const summary = `${location.name}, ${location.country}: ${weather.temperature}°C, wind ${weather.wind} km/h, ${weather.description}.`;
      weatherResult.textContent = summary;

      respond(
        `Current weather in ${location.name} is ${weather.temperature} degrees Celsius with ${weather.description} and wind speed ${weather.wind} kilometers per hour.`,
      );
    } catch (error) {
      console.error(error);
      weatherResult.textContent = "Weather request failed.";
      respond("Sorry, weather lookup failed.");
    }
  }

  async function geocodeCity(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Geocoding failed");
    const data = await res.json();

    const first = data?.results?.[0];
    if (!first) return null;

    return {
      name: first.name,
      country: first.country,
      latitude: first.latitude,
      longitude: first.longitude,
    };
  }

  async function fetchWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();

    return {
      temperature: data?.current?.temperature_2m,
      wind: data?.current?.wind_speed_10m,
      description: weatherCodeToText(data?.current?.weather_code),
    };
  }

  function weatherCodeToText(code) {
    const map = {
      0: "clear sky",
      1: "mainly clear",
      2: "partly cloudy",
      3: "overcast",
      45: "fog",
      48: "depositing rime fog",
      51: "light drizzle",
      53: "moderate drizzle",
      55: "dense drizzle",
      61: "slight rain",
      63: "moderate rain",
      65: "heavy rain",
      71: "slight snow",
      73: "moderate snow",
      75: "heavy snow",
      80: "rain showers",
      81: "moderate rain showers",
      82: "violent rain showers",
      95: "thunderstorm",
    };

    return map[code] || "normal weather";
  }

  /*********************************
   * THEME
   *********************************/
  function restoreTheme() {
    const theme = localStorage.getItem(STORAGE_KEYS.theme) || "dark";
    document.body.classList.toggle("light-mode", theme === "light");
  }

  function toggleTheme() {
    const isLight = document.body.classList.toggle("light-mode");
    localStorage.setItem(STORAGE_KEYS.theme, isLight ? "light" : "dark");
    respond(isLight ? "Switching to light mode." : "Switching to dark mode.");
  }

  /*********************************
   * COMMAND PROCESSING
   *********************************/
  function normalizeMessage(input) {
    let msg = String(input || "")
      .toLowerCase()
      .trim();

    FILLER_PHRASES.forEach((phrase) => {
      msg = msg.replace(new RegExp(`\\b${escapeRegex(phrase)}\\b`, "gi"), " ");
    });

    msg = msg.replace(/\s+/g, " ").trim();
    return msg;
  }

  function hasAny(message, phrases) {
    return phrases.some((phrase) => message.includes(phrase));
  }

  function startsWithWakeWord(message) {
    const name = getAssistant().displayName.toLowerCase();
    return message.startsWith(name + " ") || message === name;
  }

  function stripWakeWord(message) {
    const name = getAssistant().displayName.toLowerCase();
    if (message.startsWith(name + " "))
      return message.slice(name.length).trim();
    if (message === name) return "";
    return message;
  }

  function mentionsWrongAssistantName(message) {
    const correct = getAssistant().displayName.toLowerCase();
    const wrongNames = [
      "emma",
      "anish",
      "ram",
      "alexa",
      "siri",
      "jarvis",
      "cortana",
      "google",
    ];

    for (const name of wrongNames) {
      if (name !== correct && message.includes(name)) return name;
    }
    return null;
  }

  function processVoiceInput(rawMessage) {
    let normalized = normalizeMessage(rawMessage);

    const wrongName = mentionsWrongAssistantName(normalized);
    if (wrongName) {
      respond(`I am not ${wrongName}. I am ${getAssistant().displayName}.`);
      return;
    }

    if (wakeWordRequired) {
      if (!startsWithWakeWord(normalized)) {
        respond(
          `Please say ${getAssistant().displayName} before your command.`,
        );
        return;
      }
      normalized = stripWakeWord(normalized);
    } else {
      normalized = stripWakeWord(normalized);
    }

    if (!normalized) {
      respond("Yes. I am listening.");
      return;
    }

    handleCommand(normalized, rawMessage);
  }

  async function handleCommand(message, originalMessage) {
    commandPreview.textContent = `Command: ${message}`;

    if (hasAny(message, ["switch to male", "male mode", "be male"])) {
      currentMode = "male";
      localStorage.setItem(STORAGE_KEYS.assistantMode, currentMode);
      updateAssistantUI();
      renderWakeWordLabel();
      respond("Assistant switched to male mode. I am now Anish.");
      return;
    }

    if (hasAny(message, ["switch to female", "female mode", "be female"])) {
      currentMode = "female";
      localStorage.setItem(STORAGE_KEYS.assistantMode, currentMode);
      updateAssistantUI();
      renderWakeWordLabel();
      respond("Assistant switched to female mode. I am now Emma.");
      return;
    }

    if (hasAny(message, ["enable wake word", "turn on wake word"])) {
      wakeWordRequired = true;
      localStorage.setItem(STORAGE_KEYS.wakeWord, JSON.stringify(true));
      renderWakeWordLabel();
      updateCommandChips();
      respond(
        `Wake word enabled. Say ${getAssistant().displayName} before each command.`,
      );
      return;
    }

    if (hasAny(message, ["disable wake word", "turn off wake word"])) {
      wakeWordRequired = false;
      localStorage.setItem(STORAGE_KEYS.wakeWord, JSON.stringify(false));
      renderWakeWordLabel();
      updateCommandChips();
      respond("Wake word disabled.");
      return;
    }

    if (
      hasAny(message, ["dark mode", "enable dark mode", "switch to dark mode"])
    ) {
      if (!document.body.classList.contains("light-mode")) {
        respond("Dark mode is already enabled.");
      } else {
        toggleTheme();
      }
      return;
    }

    if (
      hasAny(message, [
        "light mode",
        "enable light mode",
        "switch to light mode",
      ])
    ) {
      if (document.body.classList.contains("light-mode")) {
        respond("Light mode is already enabled.");
      } else {
        toggleTheme();
      }
      return;
    }

    if (hasAny(message, ["how are you"])) {
      respond("I am functioning perfectly. How can I help you?");
      return;
    }

    if (hasAny(message, ["who are you", "introduce yourself"])) {
      respond(`I am ${getAssistant().displayName}, your personal assistant.`);
      return;
    }

    if (
      hasAny(message, ["your name", "what is your name", "tell me your name"])
    ) {
      respond(`My name is ${getAssistant().displayName}.`);
      return;
    }

    if (
      hasAny(message, ["who made you", "who created you", "who developed you"])
    ) {
      respond("I was created by Anish.");
      return;
    }

    if (
      hasAny(message, ["time", "current time", "what time", "time now"]) &&
      !hasAny(message, ["timetable", "time table"])
    ) {
      const time = new Date().toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      });
      respond(`The current time is ${time}.`);
      return;
    }

    if (
      hasAny(message, ["date", "today date", "today's date", "current date"])
    ) {
      const date = new Date().toLocaleDateString([], {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      respond(`Today's date is ${date}.`);
      return;
    }

    if (
      hasAny(message, ["what day is it", "which day is today", "day today"])
    ) {
      const day = new Date().toLocaleDateString([], { weekday: "long" });
      respond(`Today is ${day}.`);
      return;
    }

    if (message.includes("weather in ")) {
      const city = message.split("weather in ")[1]?.trim();
      if (city) {
        await handleWeather(city);
        return;
      }
    }

    if (message.startsWith("weather ")) {
      const city = message.replace(/^weather\s+/i, "").trim();
      if (city) {
        await handleWeather(city);
        return;
      }
    }

    const openMatch = matchOpenSite(message);
    if (openMatch) {
      if (openMatch.siteKey === "calculator") {
        calcInput.focus();
        respond("Calculator is ready below.");
      } else {
        openSite(openMatch.url, capitalizeWords(openMatch.siteKey));
      }
      return;
    }

    if (message.includes("search for ")) {
      const query = message.split("search for ")[1]?.trim();
      if (query) {
        openGoogleSearch(query);
        return;
      }
    }

    if (hasAny(message, ["search ", "find ", "look up "])) {
      const query = message
        .replace(/^search\s+/i, "")
        .replace(/^find\s+/i, "")
        .replace(/^look up\s+/i, "")
        .trim();

      if (query) {
        openGoogleSearch(query);
        return;
      }
    }

    if (message.startsWith("play ")) {
      const query = message.replace(/^play\s+/i, "").trim();
      if (query) {
        respond(`Certainly. Playing ${query} on YouTube.`, () => {
          window.open(
            `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
            "_blank",
          );
        });
        return;
      }
    }

    if (message.startsWith("add task ")) {
      const task = message.replace(/^add task\s+/i, "").trim();
      if (task) {
        addTodo(task);
        respond(`${randomReply(REPLIES.added)} ${task}.`);
        return;
      }
    }

    if (
      hasAny(message, [
        "show tasks",
        "show my tasks",
        "list tasks",
        "todo list",
      ])
    ) {
      const todos = getTodos();
      if (!todos.length) {
        respond("You have no tasks.");
      } else {
        const text = todos
          .map((todo, i) => `${i + 1}. ${todo.text}${todo.done ? " done" : ""}`)
          .join(". ");
        respond(`Your tasks are: ${text}.`);
      }
      return;
    }

    if (message.startsWith("complete task ")) {
      const index = extractNumber(message);
      if (index !== null) {
        const todos = getTodos();
        if (todos[index - 1]) {
          todos[index - 1].done = true;
          saveTodos(todos);
          respond(`Task ${index} marked as completed.`);
        } else {
          respond("Task number not found.");
        }
        return;
      }
    }

    if (
      message.startsWith("remove task ") ||
      message.startsWith("delete task ")
    ) {
      const index = extractNumber(message);
      if (index !== null) {
        const todos = getTodos();
        if (todos[index - 1]) {
          const removed = todos.splice(index - 1, 1)[0];
          saveTodos(todos);
          respond(`Deleted task ${removed.text}.`);
        } else {
          respond("Task number not found.");
        }
        return;
      }
    }

    if (
      hasAny(message, ["clear tasks", "delete all tasks", "remove all tasks"])
    ) {
      localStorage.removeItem(STORAGE_KEYS.todos);
      renderTodos();
      respond("All tasks cleared.");
      return;
    }

    if (message.startsWith("save note ")) {
      const text = message.replace(/^save note\s+/i, "").trim();
      noteInput.value = text;
      saveNotes();
      respond("Your note has been saved.");
      return;
    }

    if (hasAny(message, ["save notes", "save my note", "store note"])) {
      saveNotes();
      respond("Your notes have been saved.");
      return;
    }

    if (
      message.startsWith("remind me in ") ||
      message.startsWith("set reminder in ")
    ) {
      const parsed = parseReminderCommand(message);
      if (parsed) {
        const reminder = {
          id: cryptoRandomId(),
          text: parsed.text,
          triggerAt: Date.now() + parsed.ms,
          done: false,
        };
        const reminders = getReminders();
        reminders.push(reminder);
        saveReminders(reminders);
        scheduleReminder(reminder);
        respond(`Reminder scheduled for ${parsed.text}.`);
      } else {
        respond(
          "Please say a reminder like remind me in 10 minutes to drink water.",
        );
      }
      return;
    }

    if (hasAny(message, ["show reminders", "list reminders"])) {
      const reminders = getReminders().filter((r) => !r.done);
      if (!reminders.length) {
        respond("You have no active reminders.");
      } else {
        const text = reminders.map((r, i) => `${i + 1}. ${r.text}`).join(". ");
        respond(`Your reminders are: ${text}.`);
      }
      return;
    }

    if (hasAny(message, ["clear reminders", "delete all reminders"])) {
      localStorage.removeItem(STORAGE_KEYS.reminders);
      renderReminders();
      respond("All reminders cleared.");
      return;
    }

    if (message.startsWith("calculate ")) {
      const expression = message.replace(/^calculate\s+/i, "").trim();
      runCalculator(expression);
      return;
    }

    if (
      hasAny(message, ["clear history", "delete history", "remove history"])
    ) {
      localStorage.removeItem(STORAGE_KEYS.chat);
      chatHistory.innerHTML = "";
      respond("Conversation history cleared.");
      return;
    }

    if (hasAny(message, ["thank you", "thanks", "thankyou"])) {
      respond(randomReply(REPLIES.thanks));
      return;
    }

    if (hasAny(message, ["bye", "goodbye", "see you"])) {
      respond("Goodbye. Have a great day.");
      return;
    }

    openGoogleSearch(originalMessage);
  }

  function matchOpenSite(message) {
    if (!hasAny(message, ["open ", "go to ", "launch "])) return null;

    const siteName = message
      .replace(/^open\s+/i, "")
      .replace(/^go to\s+/i, "")
      .replace(/^launch\s+/i, "")
      .replace(/\s+for me$/i, "")
      .trim();

    const possibleKeys = Object.keys(SITE_MAP).sort(
      (a, b) => b.length - a.length,
    );

    for (const key of possibleKeys) {
      if (siteName.includes(key)) {
        return {
          siteKey: key,
          url: SITE_MAP[key],
        };
      }
    }

    if (siteName.includes("calculator")) {
      return {
        siteKey: "calculator",
        url: "",
      };
    }

    return null;
  }

  function openSite(url, label) {
    const phrase = randomReply(REPLIES.opening);
    respond(`${phrase} ${label}.`, () => {
      setTimeout(() => {
        const newWindow = window.open(url, "_blank");
        if (!newWindow) {
          window.location.href = url;
        }
      }, 250);
    });
  }

  function openGoogleSearch(query) {
    const cleaned = String(query || "").trim();
    respond(`${randomReply(REPLIES.search)} ${cleaned}.`, () => {
      window.open(
        `https://www.google.com/search?q=${encodeURIComponent(cleaned)}`,
        "_blank",
      );
    });
  }

  function parseReminderCommand(message) {
    const cleaned = message
      .replace(/^remind me in\s+/i, "")
      .replace(/^set reminder in\s+/i, "")
      .trim();

    const regex =
      /^(\d+)\s+(second|seconds|minute|minutes|hour|hours)\s+(?:to\s+)?(.+)$/i;

    const match = cleaned.match(regex);
    if (!match) return null;

    const value = Number(match[1]);
    const unit = match[2].toLowerCase();
    const text = match[3].trim();

    if (!value || !text) return null;

    return {
      ms: durationToMs(value, unit),
      text,
    };
  }

  /*********************************
   * HELPERS
   *********************************/
  function randomReply(group) {
    return group[Math.floor(Math.random() * group.length)];
  }

  function durationToMs(value, unit) {
    const map = {
      second: 1000,
      seconds: 1000,
      minute: 60 * 1000,
      minutes: 60 * 1000,
      hour: 60 * 60 * 1000,
      hours: 60 * 60 * 1000,
    };
    return value * (map[unit] || 60 * 1000);
  }

  function extractNumber(text) {
    const match = text.match(/\d+/);
    return match ? Number(match[0]) : null;
  }

  function getStoredArray(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function capitalizeWords(text) {
    return text.replace(/\b\w/g, (char) => char.toUpperCase());
  }

  function cryptoRandomId() {
    if (window.crypto?.randomUUID) return crypto.randomUUID();
    return "id_" + Math.random().toString(36).slice(2, 11);
  }

  function escapeHtml(text) {
    return String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function escapeRegex(text) {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
})();
