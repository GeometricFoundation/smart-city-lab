// node tests/compare.js : the JavaScript simulator must give the results of the Python one.
const fs = require("fs"), path = require("path"), lab = require("../web/engine.js");
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, "..", f), "utf8"));
const city = read("city/city.json"), rows = read("tests/expected.json");
const wrong = rows.filter(r => {
  const now = lab.run(city, r.case);
  return Object.keys(r.result).length !== Object.keys(now).length || Object.keys(now).some(k => now[k] !== r.result[k]);
});
console.log(`${rows.length - wrong.length} of ${rows.length} cases are identical`);
if (wrong.length) { console.log(JSON.stringify(wrong.map(r => r.case), null, 1)); process.exit(1); }
