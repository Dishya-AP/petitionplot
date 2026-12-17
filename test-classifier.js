const fs = require("fs");
const path = require("path");

const petitions = JSON.parse(
  fs.readFileSync(path.join(__dirname, "petitions.json"), "utf8")
);

const testingData = petitions.filter(
  petition => petition.split === "test"
);

function classifyDepartment(text) {
  const t = text.toLowerCase();

  const rules = {
    "Water Department": ["water", "pipeline", "tap", "leaking"],
    "Roads Department": ["road", "pothole", "street", "traffic"],
    "Sanitation Department": ["garbage", "waste", "dustbin", "cleaning"],
    "Electricity Department": ["electric", "wire", "streetlight", "power"],
    "Health Department": ["health", "medical", "clinic", "hospital"],
    "Transport Department": ["bus", "transport", "vehicle", "timetable"],
    "Education Department": ["school", "classroom", "library", "student"],
    "Public Safety Department": ["safety", "danger", "barrier", "threat"]
  };

  let bestDepartment = "General Administration";
  let bestScore = 0;

  for (const department in rules) {
    const score = rules[department].filter(
      word => t.includes(word)
    ).length;

    if (score > bestScore) {
      bestScore = score;
      bestDepartment = department;
    }
  }

  return bestDepartment;
}

function classifyUrgency(text) {
  const t = text.toLowerCase();

  const highWords = [
    "urgent", "emergency", "danger", "life threatening",
    "serious injury", "collapsed", "fire", "severe flooding"
  ];

  const mediumWords = [
    "not working", "broken", "leaking", "problem",
    "unsafe", "damaged", "repeated", "delay"
  ];

  if (highWords.some(word => t.includes(word))) {
    return "High";
  }

  if (mediumWords.some(word => t.includes(word))) {
    return "Medium";
  }

  return "Low";
}

let departmentCorrect = 0;
let urgencyCorrect = 0;
let bothCorrect = 0;

const startTime = performance.now();

for (const petition of testingData) {
  const predictedDepartment = classifyDepartment(petition.text);
  const predictedUrgency = classifyUrgency(petition.text);

  const departmentMatch =
    predictedDepartment === petition.department;

  const urgencyMatch =
    predictedUrgency === petition.urgency;

  if (departmentMatch) departmentCorrect++;
  if (urgencyMatch) urgencyCorrect++;
  if (departmentMatch && urgencyMatch) bothCorrect++;
}

const endTime = performance.now();

function accuracy(correct, total) {
  return total === 0
    ? "N/A"
    : ((correct / total) * 100).toFixed(2) + "%";
}

console.log("\nPETITIONPILOT CLASSIFIER TEST");
console.log("-----------------------------");
console.log("Test petitions:", testingData.length);
console.log("Department accuracy:", accuracy(departmentCorrect, testingData.length));
console.log("Urgency accuracy:", accuracy(urgencyCorrect, testingData.length));
console.log("Both correct:", accuracy(bothCorrect, testingData.length));
console.log("Processing time:", (endTime - startTime).toFixed(3), "ms");
console.log("\nTesting completed.");