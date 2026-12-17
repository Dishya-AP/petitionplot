const fs = require("fs");

const petitions = JSON.parse(
  fs.readFileSync("petitions.json", "utf8")
);

for (const split of ["train", "test"]) {
  const records = petitions.filter(p => p.split === split);

  console.log("\n" + split.toUpperCase() + " DATA");
  console.log("--------------------");

  console.log("Departments:");

  console.log(
    [...new Set(records.map(p => p.department))]
  );

  console.log("\nUrgency levels:");

  console.log(
    [...new Set(records.map(p => p.urgency))]
  );
}