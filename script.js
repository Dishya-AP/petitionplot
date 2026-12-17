// ==========================================
// PETITIONPILOT - COMPLETE JAVASCRIPT
// ==========================================

const STORAGE_KEY = "petitionPilotData";

const petitionForm = document.getElementById("petitionForm");
const petitionText = document.getElementById("petitionText");
const errorMessage = document.getElementById("error-message");
const analysisResults = document.getElementById("analysis-results");

const departmentResult = document.getElementById("department-result");
const urgencyResult = document.getElementById("urgency-result");
const reasonResult = document.getElementById("reason-result");
const repeatResult = document.getElementById("repeat-result");

const totalPetitions = document.getElementById("total-petitions");
const highPriority = document.getElementById("high-priority");
const repeatComplaints = document.getElementById("repeat-complaints");

const petitionTable = document.getElementById("petition-table-body");
const searchPetition = document.getElementById("searchPetition");
const urgencyFilter = document.getElementById("urgencyFilter");
const exportButton = document.getElementById("exportBtn");

// Load previously saved petitions.
function loadPetitions() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);
    const parsedData = savedData ? JSON.parse(savedData) : [];

    return Array.isArray(parsedData) ? parsedData : [];
  } catch (error) {
    console.error("Could not load saved petitions:", error);
    return [];
  }
}

let petitions = loadPetitions();

// Save petitions in the browser.
function savePetitions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(petitions));
    return true;
  } catch (error) {
    console.error("Could not save petitions:", error);
    errorMessage.textContent =
      "Could not save this petition. Check your browser storage.";
    return false;
  }
}

// Convert text into individual words.
function getWords(text) {
  return new Set(
    text.toLowerCase().match(/[a-z0-9]+/g) || []
  );
}

// Check whether a petition resembles an older petition.
function isRepeatComplaint(newText) {
  const newWords = getWords(newText);

  if (newWords.size === 0) {
    return false;
  }

  return petitions.some(oldPetition => {
    const oldWords = getWords(oldPetition.text);
    const combinedWords = new Set([...newWords, ...oldWords]);

    let commonWords = 0;

    newWords.forEach(word => {
      if (oldWords.has(word)) {
        commonWords++;
      }
    });

    const similarity = commonWords / combinedWords.size;

    return similarity >= 0.5;
  });
}

// Suggest a department based on complaint keywords.
function classifyDepartment(text) {
  const complaint = text.toLowerCase();

  const departments = [
    {
      name: "Water Department",
      keywords: ["water", "pipeline", "tap", "drainage leak"]
    },
    {
      name: "Electricity Department",
      keywords: ["electricity", "power cut", "electric", "street light", "transformer"]
    },
    {
      name: "Roads and Transport Department",
      keywords: ["road", "pothole", "traffic", "bus", "bridge"]
    },
    {
      name: "Sanitation Department",
      keywords: ["garbage", "waste", "rubbish", "dirty", "cleaning", "sewage"]
    },
    {
      name: "Public Health Department",
      keywords: ["hospital", "health", "medicine", "clinic", "disease"]
    },
    {
      name: "Police Department",
      keywords: ["theft", "robbery", "crime", "harassment", "police"]
    },
    {
      name: "Housing Department",
      keywords: ["housing", "building", "property", "house", "construction"]
    },
    {
      name: "Education Department",
      keywords: ["school", "teacher", "student", "college", "education"]
    }
  ];

  for (const department of departments) {
    if (department.keywords.some(keyword => complaint.includes(keyword))) {
      return department.name;
    }
  }

  return "General Administration";
}

// Suggest urgency using simple keyword rules.
function classifyUrgency(text) {
  const complaint = text.toLowerCase();

  const highWords = [
    "urgent",
    "emergency",
    "danger",
    "life threatening",
    "serious injury",
    "collapsed",
    "fire",
    "severe flooding"
  ];

  const mediumWords = [
    "not working",
    "broken",
    "leaking",
    "problem",
    "unsafe",
    "damaged",
    "repeated",
    "delay"
  ];

  if (highWords.some(word => complaint.includes(word))) {
    return {
      level: "High",
      reason: "The complaint contains keywords associated with potentially serious concerns. Human review is required."
    };
  }

  if (mediumWords.some(word => complaint.includes(word))) {
    return {
      level: "Medium",
      reason: "The complaint contains keywords suggesting a service problem that needs attention."
    };
  }

  return {
    level: "Low",
    reason: "No high- or medium-urgency keywords were detected by the basic classifier."
  };
}

// Update the dashboard statistics.
function updateStatistics() {
  totalPetitions.textContent = petitions.length;

  highPriority.textContent = petitions.filter(
    petition => petition.urgency === "High"
  ).length;

  repeatComplaints.textContent = petitions.filter(
    petition => petition.isRepeat
  ).length;
}

// Create a table cell safely.
function createCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value;
  row.appendChild(cell);
  return cell;
}

// Display petition history with search and filters.
function displayPetitions() {
  petitionTable.replaceChildren();

  const searchTerm = searchPetition.value.trim().toLowerCase();
  const selectedUrgency = urgencyFilter.value;

  const filteredPetitions = petitions.filter(petition => {
    const searchableText = [
      petition.id,
      petition.text,
      petition.department,
      petition.urgency,
      petition.status,
      petition.date
    ].join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(searchTerm);

    const matchesUrgency =
      selectedUrgency === "All" ||
      (selectedUrgency === "Manual Review"
        ? petition.status === "Manual Review"
        : petition.urgency === selectedUrgency);

    return matchesSearch && matchesUrgency;
  });

  if (filteredPetitions.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 6;
    cell.textContent = petitions.length === 0
      ? "No petitions submitted yet."
      : "No matching petitions found.";

    row.appendChild(cell);
    petitionTable.appendChild(row);
    return;
  }

  filteredPetitions.forEach(petition => {
    const row = document.createElement("tr");

    createCell(row, String(petition.id));
    createCell(row, petition.text);
    createCell(row, petition.department);

    const urgencyCell = document.createElement("td");
    const badge = document.createElement("span");

    badge.classList.add("urgency-badge");
    badge.classList.add("urgency-" + petition.urgency.toLowerCase());
    badge.textContent = petition.urgency;

    urgencyCell.appendChild(badge);
    row.appendChild(urgencyCell);

    createCell(row, petition.status);
    createCell(row, petition.date);

    petitionTable.appendChild(row);
  });
}

// Handle a new petition submission.
petitionForm.addEventListener("submit", function(event) {
  event.preventDefault();

  errorMessage.textContent = "";

  const text = petitionText.value.trim();

  if (text.length < 10) {
    errorMessage.textContent =
      "Please enter at least 10 characters describing the complaint.";
    return;
  }

  const department = classifyDepartment(text);
  const urgency = classifyUrgency(text);
  const repeat = isRepeatComplaint(text);

  const newPetition = {
    id: Date.now(),
    text: text,
    department: department,
    urgency: urgency.level,
    reason: urgency.reason,
    isRepeat: repeat,
    status: repeat ? "Manual Review" : "Pending Review",
    date: new Date().toLocaleString()
  };

  petitions.unshift(newPetition);

  if (!savePetitions()) {
    petitions.shift();
    return;
  }

  // Show the analysis.
  departmentResult.textContent = department;
  urgencyResult.textContent = urgency.level;
  reasonResult.textContent = urgency.reason;

  repeatResult.textContent = repeat
    ? "Possible repeat complaint detected. Manual review recommended."
    : "No similar previous complaint detected.";

  analysisResults.hidden = false;

  // Refresh dashboard and clear the form.
  updateStatistics();
  displayPetitions();
  petitionForm.reset();
});

// Search petitions while typing.
searchPetition.addEventListener("input", displayPetitions);

// Filter petitions by urgency.
urgencyFilter.addEventListener("change", displayPetitions);

// Protect CSV cells against spreadsheet formula injection.
function safeCSVValue(value) {
  let text = String(value ?? "");

  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  return '"' + text.replace(/"/g, '""') + '"';
}

// Export all petitions to a CSV file.
function exportPetitions() {
  if (petitions.length === 0) {
    alert("There are no petitions to export yet.");
    return;
  }

  const headings = [
    "Petition ID",
    "Petition",
    "Department",
    "Urgency",
    "Reason",
    "Repeat Complaint",
    "Status",
    "Date"
  ];

  const rows = petitions.map(petition => [
    petition.id,
    petition.text,
    petition.department,
    petition.urgency,
    petition.reason,
    petition.isRepeat ? "Yes" : "No",
    petition.status,
    petition.date
  ]);

  const csvContent = [
    headings,
    ...rows
  ].map(row => row.map(safeCSVValue).join(",")).join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement("a");

  downloadLink.href = url;
  downloadLink.download = "PetitionPilot_History.csv";

  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();

  URL.revokeObjectURL(url);
}

exportButton.addEventListener("click", exportPetitions);

// Load saved data when the page opens.
updateStatistics();
displayPetitions();

console.log("PetitionPilot JavaScript loaded successfully.");