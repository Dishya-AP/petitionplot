const fs = require("fs");
const path = require("path");

const departments = [
  {
    name: "Water Department",
    issues: [
      "An urgent water pipeline burst is flooding the street",
      "The public water tap is leaking and needs repair",
      "The water supply schedule needs to be updated"
    ]
  },
  {
    name: "Roads Department",
    issues: [
      "A dangerous road collapse is putting commuters at risk",
      "A damaged road needs repair",
      "A road sign needs repainting"
    ]
  },
  {
    name: "Sanitation Department",
    issues: [
      "An emergency garbage overflow is creating a serious public health risk",
      "Garbage has not been collected and is piling up",
      "A public dustbin needs replacement"
    ]
  },
  {
    name: "Electricity Department",
    issues: [
      "An exposed electric wire is creating an immediate danger",
      "A streetlight is not working and needs repair",
      "A public area's lighting schedule needs adjustment"
    ]
  },
  {
    name: "Health Department",
    issues: [
      "An urgent medical emergency requires immediate attention",
      "The local health centre has a shortage of basic supplies",
      "The clinic's appointment information needs updating"
    ]
  },
  {
    name: "Transport Department",
    issues: [
      "A bus accident has created a dangerous situation",
      "The public bus service is repeatedly delayed",
      "A bus stop timetable needs updating"
    ]
  },
  {
    name: "Education Department",
    issues: [
      "A school building has a dangerous structural problem",
      "The school classroom ceiling is damaged",
      "The school library needs additional books"
    ]
  },
  {
    name: "Public Safety Department",
    issues: [
      "An urgent safety threat has been reported in the neighbourhood",
      "A damaged public safety barrier needs repair",
      "A public notice board needs new information"
    ]
  }
];

const locations = [
  "near the central market",
  "beside the main bus stand",
  "in the northern neighbourhood",
  "near the railway station",
  "beside the public park",
  "in the southern residential area",
  "near the government school",
  "beside the community centre",
  "in the eastern neighbourhood",
  "near the town library",
  "in the western residential area"
];

const urgencies = ["High", "Medium", "Low"];
const training = [];
const testing = [];

// Make 10 examples for each department and urgency.
for (const department of departments) {
  for (let u = 0; u < 3; u++) {
    for (let i = 0; i < 10; i++) {
      const record = {
        text: `${department.issues[u]} ${locations[i]}.`,
        department: department.name,
        urgency: urgencies[u],
        synthetic: true
      };

      // Two examples from every group go into testing.
      if (i < 2) {
        testing.push(record);
      } else {
        training.push(record);
      }
    }
  }
}

// Add 14 extra training examples and 1 extra testing example.
for (let i = 0; i < 15; i++) {
  const department = departments[Math.floor(i / 3)];
  const urgencyIndex = i % 3;

  const record = {
    text: `${department.issues[urgencyIndex]} ${locations[10]}.`,
    department: department.name,
    urgency: urgencies[urgencyIndex],
    synthetic: true
  };

  if (i === 0) {
    testing.push(record);
  } else {
    training.push(record);
  }
}

const petitions = [
  ...training.map((p, i) => ({
    ...p,
    id: i + 1,
    split: "train"
  })),
  ...testing.map((p, i) => ({
    ...p,
    id: training.length + i + 1,
    split: "test"
  }))
];

const outputPath = path.join(__dirname, "petitions.json");

fs.writeFileSync(
  outputPath,
  JSON.stringify(petitions, null, 2),
  "utf8"
);

console.log("PetitionPilot dataset generated!");
console.log("Total petitions:", petitions.length);
console.log("Training petitions:", training.length);
console.log("Testing petitions:", testing.length);
console.log("Unique petition texts:", new Set(petitions.map(p => p.text)).size);
console.log("Saved to:", outputPath);