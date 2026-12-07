import {
  firebaseConfig,
  isFirebaseConfigured
} from "./firebase-config.js?v=2";
console.log("FIREBASE CONFIG CHECK:", {
  configured: isFirebaseConfigured,
  projectId: firebaseConfig.projectId,
  apiKeyPresent: Boolean(firebaseConfig.apiKey),
  authDomainPresent: Boolean(firebaseConfig.authDomain),
  appIdPresent: Boolean(firebaseConfig.appId)
});

import {
  initializeApp,
  getApps,
  getApp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

// ==================================
// CAMPUSVERSE INITIALIZATION
// ==================================

const $ = id => document.getElementById(id);

const STORAGE_KEY = "campusverse_v1";

const defaultState = {
  xp: 0,
  quizzes: 0,
  name: "Student",
  email: "",
  photo: "",
  notes: 3
};

function loadState() {
  try {
    return {
      ...defaultState,
      ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
    };
  } catch {
    return { ...defaultState };
  }
}

let state = loadState();
let firebaseAuth = null;
let db = null;
let currentUser = null;
let quizIndex = 0;
let correctCount = 0;
let answered = false;

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderStats();
}

function toast(message) {
  const el = $("toast");
  if (!el) return;

  el.textContent = message;
  el.classList.add("show");

  setTimeout(() => el.classList.remove("show"), 2200);
}

// ==================================
// STUDY NOTES
// ==================================

const notes = [
  {
    subject: "Java",
    title: "OOP concepts",
    body: "Object-oriented programming organizes code using classes and objects. Four key ideas are encapsulation, inheritance, polymorphism and abstraction."
  },
  {
    subject: "DBMS",
    title: "Database basics",
    body: "A database is an organized collection of data. A DBMS helps create, store, retrieve, update and manage data efficiently."
  },
  {
    subject: "ADS",
    title: "Data structures",
    body: "A data structure organizes data for efficient use. Common examples include arrays, linked lists, stacks, queues, trees and graphs."
  },
  {
    subject: "Java",
    title: "What is a class?",
    body: "A class is a blueprint for creating objects. It defines fields and methods."
  },
  {
    subject: "DBMS",
    title: "Primary key",
    body: "A primary key uniquely identifies each row in a database table."
  },
  {
    subject: "ADS",
    title: "Time complexity",
    body: "Time complexity describes how an algorithm's running time grows with input size."
  }
];

// ==================================
// QUIZ QUESTIONS
// ==================================

const questions = [
  {
    q: "Which Java concept allows one class to acquire another class's properties?",
    a: ["Encapsulation", "Inheritance", "Compilation", "Iteration"],
    correct: 1,
    why: "Inheritance lets a class reuse and extend another class."
  },
  {
    q: "Which data structure follows FIFO?",
    a: ["Stack", "Tree", "Queue", "Graph"],
    correct: 2,
    why: "A queue follows First In, First Out."
  },
  {
    q: "Which SQL command retrieves data?",
    a: ["SELECT", "DELETE", "UPDATE", "INSERT"],
    correct: 0,
    why: "SELECT retrieves rows from a database."
  },
  {
    q: "What does CPU stand for?",
    a: ["Central Processing Unit", "Computer Personal Utility", "Core Program Unit", "Central Print Utility"],
    correct: 0,
    why: "CPU stands for Central Processing Unit."
  },
  {
    q: "Which is used to style a web page?",
    a: ["HTML", "CSS", "SQL", "Java"],
    correct: 1,
    why: "CSS controls the visual presentation of web pages."
  }
];

// ==================================
// DASHBOARD STATISTICS
// ==================================

function renderStats() {
  const level = Math.floor(state.xp / 100) + 1;

  ["xpTop", "xpValue", "profileXP"].forEach(id => {
    if ($(id)) $(id).textContent = state.xp;
  });

  ["quizValue", "profileQuizzes"].forEach(id => {
    if ($(id)) $(id).textContent = state.quizzes;
  });

  if ($("notesValue")) $("notesValue").textContent = notes.length;

  if ($("levelValue")) $("levelValue").textContent = level;
  if ($("profileLevel")) $("profileLevel").textContent = level;

  if ($("welcomeName")) {
    $("welcomeName").textContent = (state.name || "Student") + " 👋";
  }

  if ($("profileName")) {
    $("profileName").textContent = state.name || "Student";
  }

  if ($("profileEmail")) {
    $("profileEmail").textContent = state.email || "Guest account";
  }

  const initial = (state.name || "S").charAt(0).toUpperCase();

  ["profileAvatar", "bigAvatar"].forEach(id => {
    if (!$(id)) return;

    if (state.photo) {
      $(id).style.backgroundImage = `url("${state.photo}")`;
      $(id).style.backgroundSize = "cover";
      $(id).style.backgroundPosition = "center";
      $(id).textContent = "";
    } else {
      $(id).style.backgroundImage = "none";
      $(id).textContent = initial;
    }
  });
}

// ==================================
// PAGE NAVIGATION
// ==================================

function go(page) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("active", p.id === page);
  });

  document.querySelectorAll(".nav-item").forEach(b => {
    b.classList.toggle("active", b.dataset.page === page);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach(b => {
  b.addEventListener("click", () => go(b.dataset.page));
});

document.querySelectorAll("[data-go]").forEach(b => {
  b.addEventListener("click", () => go(b.dataset.go));
});

$("profileAvatar")?.addEventListener("click", () => go("profile"));

// ==================================
// STUDY NOTES RENDERING
// ==================================

function renderNotes(filter = "all") {
  const list = $("notesList");
  if (!list) return;

  list.innerHTML = "";

  notes.filter(n => filter === "all" || n.subject === filter).forEach(n => {
    const card = document.createElement("article");
    card.className = "note-card";

    const subject = document.createElement("span");
    subject.className = "subject";
    subject.textContent = n.subject;

    const title = document.createElement("h3");
    title.textContent = n.title;

    const body = document.createElement("p");
    body.textContent = n.body;

    const btn = document.createElement("button");
    btn.textContent = "Mark revised ✓";

    btn.addEventListener("click", () => {
      state.xp += 5;
      save();
      toast("Nice revision! +5 XP");
    });

    card.append(subject, title, body, btn);
    list.append(card);
  });
}

document.querySelectorAll(".filter").forEach(b => {
  b.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(x => {
      x.classList.remove("active");
    });

    b.classList.add("active");
    renderNotes(b.dataset.subject);
  });
});

// ==================================
// QUIZ SYSTEM
// ==================================

function showQuestion() {
  const q = questions[quizIndex];
  answered = false;

  $("questionCount").textContent =
    `QUESTION ${quizIndex + 1}/${questions.length}`;

  $("quizScore").textContent = `${correctCount} correct`;

  $("quizProgress").style.width =
    `${(quizIndex + 1) / questions.length * 100}%`;

  $("questionText").textContent = q.q;
  $("answerFeedback").textContent = "";

  $("nextQuestion").classList.add("hidden");
  $("answerOptions").innerHTML = "";

  q.a.forEach((answer, i) => {
    const btn = document.createElement("button");
    btn.className = "answer-option";
    btn.textContent = answer;

    btn.addEventListener("click", () => chooseAnswer(i, btn));

    $("answerOptions").append(btn);
  });
}

function chooseAnswer(index, button) {
  if (answered) return;

  answered = true;

  const q = questions[quizIndex];
  const buttons = [...$("answerOptions").children];

  buttons.forEach((b, i) => {
    b.disabled = true;

    if (i === q.correct) {
      b.classList.add("correct");
    }
  });

  if (index === q.correct) {
    correctCount++;
    state.xp += 10;
    save();

    $("answerFeedback").textContent =
      "Correct! +10 XP. " + q.why;
  } else {
    $("answerFeedback").textContent =
      "Not quite. " + q.why;

    button.classList.add("wrong");
  }

  $("quizScore").textContent = `${correctCount} correct`;

  $("nextQuestion").classList.remove("hidden");

  $("nextQuestion").textContent =
    quizIndex === questions.length - 1
      ? "See results"
      : "Next question →";
}

$("startQuiz")?.addEventListener("click", () => {
  quizIndex = 0;
  correctCount = 0;

  $("quizPanel").classList.remove("hidden");

  showQuestion();

  $("quizPanel").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
});

$("nextQuestion")?.addEventListener("click", () => {
  if (quizIndex < questions.length - 1) {
    quizIndex++;
    showQuestion();
  } else {
    state.quizzes++;
    save();

    $("questionText").textContent =
      `Quiz complete! You got ${correctCount}/${questions.length}.`;

    $("answerOptions").innerHTML = "";

    $("answerFeedback").textContent =
      `You earned ${correctCount * 10} XP. Great effort!`;

    $("nextQuestion").classList.add("hidden");
    $("questionCount").textContent = "RESULT";

    toast("Quiz completed!");
  }
});

// ==================================
// RESET LOCAL PROGRESS
// ==================================

$("resetBtn")?.addEventListener("click", () => {
  if (confirm("Reset XP and quiz progress on this device?")) {
    state.xp = 0;
    state.quizzes = 0;

    save();
    toast("Local progress reset.");
  }
});

// ==================================
// STUDENT PROFILE INTERFACE
// ==================================

function createProfileForm() {
  const page = $("profile");

  if (!page || $("studentProfileForm")) return;

  const style = document.createElement("style");

  style.textContent = `
    .cv-profile-card {
      background: var(--card, #ffffff);
      padding: 20px;
      border-radius: 18px;
      margin-top: 20px;
      box-shadow: 0 5px 20px rgba(0,0,0,.07);
    }

    .cv-profile-card h2 { margin-top: 0; }

    .cv-profile-card label {
      display: block;
      margin: 13px 0 6px;
      font-weight: 600;
    }

    .cv-profile-card input,
    .cv-profile-card select {
      width: 100%;
      box-sizing: border-box;
      padding: 12px;
      border: 1px solid #ccc;
      border-radius: 10px;
      font-size: 15px;
      background: transparent;
      color: inherit;
    }

    .cv-profile-card button {
      width: 100%;
      margin-top: 18px;
      padding: 13px;
      border: 0;
      border-radius: 12px;
      background: #6655e8;
      color: white;
      font-weight: 700;
      font-size: 15px;
    }

    .cv-profile-status {
      margin-top: 12px;
      font-size: 14px;
    }
  `;

  document.head.append(style);

  const card = document.createElement("section");
  card.className = "cv-profile-card";

  card.innerHTML = `
    <h2>🎓 Student Information</h2>
    <p>Complete your student profile below.</p>

    <form id="studentProfileForm">

      <label for="studentFullName">Full Name</label>
      <input id="studentFullName" maxlength="80" required>

      <label for="studentCollege">College Name</label>
      <input id="studentCollege" maxlength="120">

      <label for="studentDepartment">Department</label>
      <select id="studentDepartment">
        <option value="">Select Department</option>
        <option value="CSE">Computer Science (CSE)</option>
        <option value="ECE">Electronics (ECE)</option>
        <option value="EEE">Electrical (EEE)</option>
        <option value="IT">Information Technology (IT)</option>
        <option value="Mechanical">Mechanical</option>
        <option value="Civil">Civil</option>
        <option value="Other">Other</option>
      </select>

      <label for="studentRollNumber">Roll Number</label>
      <input id="studentRollNumber" maxlength="40">

      <label for="studentYear">Year of Study</label>
      <select id="studentYear">
        <option value="">Select Year</option>
        <option value="1st Year">1st Year</option>
        <option value="2nd Year">2nd Year</option>
        <option value="3rd Year">3rd Year</option>
        <option value="4th Year">4th Year</option>
      </select>

      <label for="studentPhone">Phone Number</label>
      <input id="studentPhone" type="tel"
        maxlength="20" autocomplete="tel">

      <button type="submit" id="saveStudentProfile">
        Save Student Profile
      </button>

      <p id="studentProfileStatus" class="cv-profile-status">
        Sign in with Google to save your profile.
      </p>

    </form>
  `;

  page.append(card);

  $("studentProfileForm").addEventListener("submit", saveStudentProfile);
}

// ==================================
// FIRESTORE PROFILE
// ==================================

function fillProfileForm(data = {}) {
  if (!$("studentFullName")) return;

  $("studentFullName").value = data.name || state.name || "";
  $("studentCollege").value = data.college || "";
  $("studentDepartment").value = data.department || "";
  $("studentRollNumber").value = data.rollNumber || "";
  $("studentYear").value = data.studyYear || "";
  $("studentPhone").value = data.phone || "";
}

async function loadStudentProfile(user) {
  const status = $("studentProfileStatus");

  try {
    const profileRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(profileRef);

    const data = snapshot.exists() ? snapshot.data() : {};

    fillProfileForm(data);

    if (status) {
      status.textContent = snapshot.exists()
        ? "Your saved profile has been loaded."
        : "Welcome! Complete your student profile.";
    }
  } catch (error) {
    console.error("Profile loading error:", error);

    if (status) {
      status.textContent = "Could not load profile: " + error.message;
    }
  }
}

async function saveStudentProfile(event) {
  event.preventDefault();

  if (!currentUser || !db) {
    toast("Please sign in with Google first.");
    return;
  }

  const button = $("saveStudentProfile");
  const status = $("studentProfileStatus");

  const profile = {
    name: $("studentFullName").value.trim(),
    email: currentUser.email || "",
    photo: currentUser.photoURL || "",
    college: $("studentCollege").value.trim(),
    department: $("studentDepartment").value,
    rollNumber: $("studentRollNumber").value.trim(),
    studyYear: $("studentYear").value,
    phone: $("studentPhone").value.trim()
  };

  if (!profile.name) {
    toast("Please enter your name.");
    return;
  }

  button.disabled = true;
  button.textContent = "Saving...";

  try {
    await setDoc(
      doc(db, "users", currentUser.uid),
      {
        ...profile,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );

    state.name = profile.name;
    state.email = profile.email;
    state.photo = profile.photo;

    save();

    status.textContent = "✓ Student profile saved successfully!";
    toast("Profile saved successfully!");
  } catch (error) {
    console.error("Profile save error:", error);

    status.textContent = "Save failed: " + error.message;
    toast("Unable to save profile.");
  } finally {
    button.disabled = false;
    button.textContent = "Save Student Profile";
  }
}

// ==================================
// GOOGLE AUTHENTICATION
// ==================================

async function googleLogin() {
  if (!firebaseAuth) {
    toast("Firebase is not configured.");
    return;
  }

  try {
    const provider = new GoogleAuthProvider();

    await signInWithPopup(firebaseAuth, provider);
  } catch (error) {
    console.error("Google login error:", error);

    if ($("authMessage")) {
      $("authMessage").textContent =
        "Login failed: " + error.message;
    }

    toast("Google login failed.");
  }
}

$("googleBtn")?.addEventListener("click", googleLogin);

$("signOutBtn")?.addEventListener("click", async () => {
  if (!firebaseAuth) return;

  try {
    await signOut(firebaseAuth);
    toast("Signed out successfully.");
  } catch (error) {
    console.error(error);
    toast("Sign out failed.");
  }
});

// ==================================
// AUTH STATE LISTENER
// ==================================

function initializeFirebase() {
  if (!isFirebaseConfigured) {
    if ($("authMessage")) {
      $("authMessage").textContent =
        "Google login is not configured.";
    }
    return;
  }

  try {
    const app = getApps().length
      ? getApp()
      : initializeApp(firebaseConfig);

    firebaseAuth = getAuth(app);
    db = getFirestore(app);

    onAuthStateChanged(firebaseAuth, async user => {
      currentUser = user;

      if (user) {
        state.name = user.displayName || state.name;
        state.email = user.email || "";
        state.photo = user.photoURL || "";

        save();

        if ($("authMessage")) {
          $("authMessage").textContent =
            "Signed in as " + state.email;
        }

        $("signOutBtn")?.classList.remove("hidden");

        await loadStudentProfile(user);

      } else {
        state.email = "";
        state.photo = "";

        save();

        if ($("authMessage")) {
          $("authMessage").textContent =
            "Sign in with Google to access your profile.";
        }

        $("signOutBtn")?.classList.add("hidden");

        fillProfileForm();
        
        if ($("studentProfileStatus")) {
          $("studentProfileStatus").textContent =
            "Sign in with Google to save your profile.";
        }
      }
    });

  } catch (error) {
    console.error("Firebase initialization error:", error);

    if ($("authMessage")) {
      $("authMessage").textContent =
        "Firebase setup error: " + error.message;
    }
  }
}

// ==================================
// START APPLICATION
// ==================================

createProfileForm();
renderStats();
renderNotes();
initializeFirebase();

if (
  "serviceWorker" in navigator &&
  location.protocol.startsWith("http")
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => {
      console.warn("Service worker registration failed:", error);
    });
  });
}
