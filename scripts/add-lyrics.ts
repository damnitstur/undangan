import fs from "fs";
const path = "src/data/animation-config.json";
const cfg = JSON.parse(fs.readFileSync(path, "utf-8"));
if (!cfg.sections.brideGroom.lyrics) {
  cfg.sections.brideGroom.lyrics = [];
}
fs.writeFileSync(path, JSON.stringify(cfg, null, 2));
console.log("Done - brideGroom.lyrics added:", cfg.sections.brideGroom.lyrics);
