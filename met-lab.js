/* ═══════════════════════════════════════════════════════════════
   KPRIET MET Lab · Machine Usage Tracker — app.js
   ═══════════════════════════════════════════════════════════════ */

// ─────────────────────────────────────────────────────────────
// CONFIGURATION  ← Fill in your Google Apps Script Web App URL
// ─────────────────────────────────────────────────────────────
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyFxsUd-yJrTy5xDlUG896-wX2qu9-A00PlFcjbsn7SINY_1ZvJcCsWQuxFVhyCmaTU/exec";

// ─────────────────────────────────────────────────────────────
// RESOURCES
// ─────────────────────────────────────────────────────────────
const RESOURCES = [
  { id: "r1", icon: "🧩", name: "Micro Controller Kit" },
  { id: "r2", icon: "⚙️", name: "Servo Controller" },
  { id: "r3", icon: "🔌", name: "Electro Pneumatic Trainer Kit (JTKB) with SMPS" },
  { id: "r4", icon: "📡", name: "PID Controller Interfacing" },
  { id: "r5", icon: "🌀", name: "Control of Velocity and Direction" },
  { id: "r6", icon: "💻", name: "Computerized Data Logging for Temperature & Pressure Control" },
  { id: "r7", icon: "💨", name: "Basic Pneumatic Trainer Kit (JTKS)" },
  { id: "r8", icon: "🔧", name: "Basic Hydraulic Trainer Kit" },
  { id: "r9", icon: "🧠", name: "Micro Controller Kit with Interface" },
  { id: "r10", icon: "⚡", name: "Electro Pneumatic Trainer Upgrade Kit" },
  { id: "r11", icon: "🔄", name: "JTK8 To JTK9 Upgrade Kit" },
  { id: "r12", icon: "🎛️", name: "Speed Control of AC/DC Drivers" },
  { id: "r13", icon: "🔗", name: "I/O Interface Kit" },
  { id: "r14", icon: "📷", name: "Image Processing System With Hardware and Software" },
  { id: "r15", icon: "🖥️", name: "Microprocessor Trainer Kit 8085-LCD Version" },
];

// ─────────────────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────────────────
let state = {
  currentPage: 1,
  // Page 1
  userName: "",
  rollNumber: "",
  phoneNumber: "",
  dateOfUsage: "",
  selectedResource: null,
  // Page 2
  purpose: "",
  startTime: "",
  duration: "",
  revenue: "",
  // Page 3
  technicianName: "",
  studentsCount: "",
};

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
function today() {
  const d = new Date();
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
}
function currentTime() {
  const d = new Date();
  return d.toTimeString().slice(0, 5);            // HH:MM
}
function formatTime12(hhmm) {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = ((h % 12) || 12);
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}
function el(id) { return document.getElementById(id); }

function showToast(msg) {
  const t = el("toastError");
  t.textContent = msg;
  t.classList.add("visible");
  setTimeout(() => t.classList.remove("visible"), 3800);
}

function setLoading(on) {
  const o = el("loadingOverlay");
  if (on) o.classList.add("visible"); else o.classList.remove("visible");
}

// ─────────────────────────────────────────────────────────────
// BUILD RESOURCE GRID
// ─────────────────────────────────────────────────────────────
function buildResourceGrid() {
  const grid = el("resourceGrid");
  grid.innerHTML = "";
  RESOURCES.forEach(r => {
    const card = document.createElement("div");
    card.className = "resource-card";
    card.dataset.id = r.id;
    if (state.selectedResource && state.selectedResource.id === r.id) {
      card.classList.add("selected");
    }
    card.innerHTML = `
      <span class="selected-tick">✔</span>
      <span class="resource-icon">${r.icon}</span>
      <span class="resource-name">${r.name}</span>
    `;
    card.addEventListener("click", () => selectResource(r, card));
    grid.appendChild(card);
  });
}

function selectResource(resource, card) {
  // Deselect all
  document.querySelectorAll(".resource-card").forEach(c => c.classList.remove("selected"));
  // Select clicked
  card.classList.add("selected");
  state.selectedResource = resource;
  // Show badge
  const badge = el("selectionBadge");
  el("selectionBadgeText").textContent = `Selected: ${resource.name}`;
  badge.style.display = "flex";
  updateNextBtn1();
}

// ─────────────────────────────────────────────────────────────
// SAVE / RESTORE STATE FROM DOM
// ─────────────────────────────────────────────────────────────
function readPage1() {
  state.userName = el("userName").value.trim();
  state.rollNumber = el("rollNumber").value.trim();
  state.phoneNumber = el("phoneNumber").value.trim();
}
function readPage2() {
  state.purpose = el("purpose").value.trim();
  state.startTime = el("startTime").value;
  state.duration = el("duration").value.trim();
  state.revenue = el("revenue").value.trim();
}
function readPage3() {
  state.technicianName = el("technicianName").value.trim();
  state.studentsCount = el("studentsCount").value.trim();
}

function restorePage1() {
  el("userName").value = state.userName;
  el("rollNumber").value = state.rollNumber;
  el("phoneNumber").value = state.phoneNumber;
}
function restorePage2() {
  el("purpose").value = state.purpose;
  el("startTime").value = state.startTime;
  el("duration").value = state.duration;
  el("revenue").value = state.revenue;
}
function restorePage3() {
  el("technicianName").value = state.technicianName;
  el("studentsCount").value = state.studentsCount;
}

// ─────────────────────────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────────────────────────
function validatePage1() {
  readPage1();
  let ok = true;

  ["userName", "rollNumber", "phoneNumber"].forEach(id => {
    el(id).classList.remove("error-field");
  });

  if (!state.userName) {
    el("userName").classList.add("error-field");
    ok = false;
  }
  if (!state.rollNumber) {
    el("rollNumber").classList.add("error-field");
    ok = false;
  }
  if (!/^\d{10}$/.test(state.phoneNumber)) {
    el("phoneNumber").classList.add("error-field");
    ok = false;
  }
  if (!state.selectedResource) {
    ok = false;
  }
  if (!ok) {
    showToast("⚠️ Please fill all required fields and select a machine.");
  }
  return ok;
}

function validatePage2() {
  readPage2();
  let ok = true;
  el("purpose").classList.remove("error-field");
  if (!state.purpose) {
    el("purpose").classList.add("error-field");
    ok = false;
  }
  if (!ok) {
    showToast("⚠️ Please describe the purpose of usage.");
  }
  return ok;
}

// ─────────────────────────────────────────────────────────────
// NEXT BUTTON STATE
// ─────────────────────────────────────────────────────────────
function updateNextBtn1() {
  readPage1();
  const allFilled = state.userName && state.rollNumber && /^\d{10}$/.test(state.phoneNumber) && state.selectedResource;
  el("nextBtn1").disabled = !allFilled;
}

function wireInputListeners() {
  ["userName", "rollNumber", "phoneNumber"].forEach(id => {
    el(id).addEventListener("input", updateNextBtn1);
  });
}

// ─────────────────────────────────────────────────────────────
// PAGE NAVIGATION
// ─────────────────────────────────────────────────────────────
function goToPage(target) {
  const current = state.currentPage;

  if (target > current) {
    // Moving forward — validate first
    if (current === 1 && !validatePage1()) return;
    if (current === 2 && !validatePage2()) return;
    if (current === 2) readPage2();
  }

  // Hide current page
  el(`page${current}`).classList.remove("active");

  // Save state before leaving
  if (current === 1) readPage1();
  if (current === 2) readPage2();
  if (current === 3) readPage3();

  // Show target page
  state.currentPage = target;
  el(`page${target}`).classList.add("active");

  // Restore inputs
  if (target === 1) restorePage1();
  if (target === 2) {
    restorePage2();
    // Auto-fill start time only if blank
    if (!state.startTime) {
      const t = currentTime();
      el("startTime").value = t;
      state.startTime = t;
    }
  }
  if (target === 3) {
    restorePage3();
    buildSummary();
  }

  // Update progress indicator
  updateProgress(target);

  // Scroll to top
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ─────────────────────────────────────────────────────────────
// PROGRESS DOTS
// ─────────────────────────────────────────────────────────────
function updateProgress(page) {
  [1, 2, 3].forEach(n => {
    const step = el(`step${n}Indicator`);
    step.classList.remove("active", "done");
    if (n < page) step.classList.add("done");
    else if (n === page) step.classList.add("active");
  });
  ["line12", "line23"].forEach((id, idx) => {
    const lineEl = el(id);
    lineEl.classList.toggle("done", page > idx + 1);
  });
}

// ─────────────────────────────────────────────────────────────
// SUMMARY BUILDER (Page 3)
// ─────────────────────────────────────────────────────────────
function buildSummary() {
  readPage3();
  const rows = [
    ["Date", state.dateOfUsage],
    ["Name", state.userName],
    ["Roll No.", state.rollNumber],
    ["Phone", state.phoneNumber],
    ["Machine", state.selectedResource ? state.selectedResource.name : "—"],
    ["Purpose", state.purpose || "—"],
    ["Start Time", state.startTime ? formatTime12(state.startTime) : "—"],
    ["Duration", state.duration ? `${state.duration} minutes` : "—"],
    ["Revenue", state.revenue ? `₹${Number(state.revenue).toLocaleString("en-IN")}` : "—"],
  ];
  const grid = el("summaryGrid");
  grid.innerHTML = rows.map(([k, v]) => `
    <div class="summary-row">
      <span class="summary-key">${k}</span>
      <span class="summary-val">${v}</span>
    </div>
  `).join("");
}

// ─────────────────────────────────────────────────────────────
// SUBMIT
// ─────────────────────────────────────────────────────────────
async function submitForm() {
  readPage3();

  const payload = {
    dateOfUsage: state.dateOfUsage,
    name: state.userName,
    rollNumber: state.rollNumber,
    phoneNumber: state.phoneNumber,
    machineName: state.selectedResource ? state.selectedResource.name : "",
    purpose: state.purpose,
    startTime: state.startTime ? formatTime12(state.startTime) : "",
    duration: state.duration ? `${state.duration} minutes` : "",
    revenue: state.revenue ? `₹${state.revenue}` : "₹0",
    technicianName: state.technicianName,
    studentsCount: state.studentsCount,
  };

  setLoading(true);

  try {
    // We use no-cors to avoid preflight issues with Apps Script
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setLoading(false);
    showSuccess(payload);
  } catch (err) {
    setLoading(false);
    showToast("❌ Submission failed. Please check your connection and try again.");
    console.error("Submit error:", err);
  }
}

function showSuccess(payload) {
  // Hide page 3
  el("page3").classList.remove("active");
  updateProgress(4);

  // Fill success detail card
  const detail = el("successDetail");
  detail.innerHTML = `
    <div class="summary-grid">
      ${[
      ["👤 Name", payload.name],
      ["🎓 Roll No.", payload.rollNumber],
      ["🔩 Machine", payload.machineName],
      ["📅 Date", payload.dateOfUsage],
      ["⏱️ Duration", payload.duration || "—"],
      ["💰 Revenue", payload.revenue],
    ].map(([k, v]) => `
        <div class="summary-row">
          <span class="summary-key">${k}</span>
          <span class="summary-val">${v}</span>
        </div>
      `).join("")}
    </div>
  `;

  el("pageSuccess").classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ─────────────────────────────────────────────────────────────
// RESET
// ─────────────────────────────────────────────────────────────
function resetForm() {
  state = {
    currentPage: 1,
    userName: "", rollNumber: "", phoneNumber: "",
    dateOfUsage: today(),
    selectedResource: null,
    purpose: "", startTime: "", duration: "", revenue: "",
    technicianName: "", studentsCount: "",
  };

  // Reset DOM inputs (page 1)
  ["userName", "rollNumber", "phoneNumber"].forEach(id => {
    el(id).value = "";
    el(id).classList.remove("error-field");
  });
  el("dateOfUsage").value = today();
  el("purpose").value = "";
  el("startTime").value = "";
  el("duration").value = "";
  el("revenue").value = "";
  el("technicianName").value = "";
  el("studentsCount").value = "";

  el("selectionBadge").style.display = "none";
  buildResourceGrid();

  el("pageSuccess").classList.remove("active");
  el("page1").classList.add("active");
  updateProgress(1);
  updateNextBtn1();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ─────────────────────────────────────────────────────────────
// PHONE NUMBER — Allow digits only
// ─────────────────────────────────────────────────────────────
function wirePhoneFilter() {
  el("phoneNumber").addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "").slice(0, 10);
    updateNextBtn1();
  });
}

// ─────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  // Auto-fill date
  state.dateOfUsage = today();
  el("dateOfUsage").value = state.dateOfUsage;

  // Build resource grid
  buildResourceGrid();

  // Wire input listeners
  wireInputListeners();
  wirePhoneFilter();

  // Start with Next disabled
  updateNextBtn1();

  // Initial progress state
  updateProgress(1);
});
