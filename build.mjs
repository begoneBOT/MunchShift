import { readFileSync, writeFileSync } from "node:fs";
import { Script } from "node:vm";
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const script =
  '(()=>{"use strict";\n' +
  ["studio.js", "sheet.js", "desk.js"]
    .map((f) => read("src/" + f))
    .join("\n;\n") +
  "\n})()";
const css = read("src/desk.css") + "\n" + read("src/sheet.css");
new Script(script);
if (/<\/script/i.test(script) || /<\/style/i.test(css))
  throw Error("Escape inline delimiters before release.");
const app = read("src/layout.html")
  .replace("/*STYLE*/", () => css)
  .replace("/*CODE*/", () => script);
for (const path of ["MunchShift.html", "docs/index.html"]) {
  if (process.argv.includes("--check")) {
    if (app !== read(path))
      throw Error("Rebuild " + path + " with npm run build");
  } else writeFileSync(new URL(path, import.meta.url), app);
}
