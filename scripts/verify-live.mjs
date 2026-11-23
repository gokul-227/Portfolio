import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const origin = "https://gokul-portfolio-227.web.app";
const paths = [
  "index.html",
  "about-cloud.html",
  "resume-cloud.html",
  "portfolio-cloud.html",
  "contact.html",
  "assets/css/main.css",
  "assets/js/main.js",
];
const hash = (b) => createHash("sha256").update(b).digest("hex");
let failures = [];
for (let attempt = 0; attempt < 4; attempt++) {
  failures = [];
  for (const file of paths) {
    const response = await fetch(origin + "/" + file, {
      headers: { "Cache-Control": "no-cache" },
    });
    const live = Buffer.from(await response.arrayBuffer());
    const local = await readFile("public/" + file);
    if (response.status !== 200 || hash(live) !== hash(local))
      failures.push({
        path: file,
        status: response.status,
        expected: hash(local),
        actual: hash(live),
      });
  }
  if (!failures.length) {
    console.log("Verified exact live content for all seven legacy core files.");
    break;
  }
  if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 5000));
}
if (failures.length) {
  console.error(JSON.stringify(failures, null, 2));
  process.exit(1);
}
