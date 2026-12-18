import fs from "node:fs";
import { execSync } from "node:child_process";

const service = process.argv[2];
if (!["wajik", "api", "web"].includes(service))
  throw Error("Specify wajik, api or web");
const src = "apps/" + service;
const dir = "../_production/anime-" + service + "-hafiz326";
fs.mkdirSync(dir, { recursive: true });
const copy = (file) =>
  fs.cpSync(src + "/" + file, dir + "/" + file, { recursive: true });
const pkg = JSON.parse(fs.readFileSync(src + "/package.json"));
pkg.engines = { node: "24.x" };
if (service === "web") {
  for (const f of [
    "app",
    "components",
    "public",
    "lib",
    "styles",
    "tsconfig.json",
    "postcss.config.js",
    "tailwind.config.ts",
    "next.config.mjs",
    ".eslintrc.json",
  ])
    copy(f);
  const ts = JSON.parse(fs.readFileSync(src + "/tsconfig.json"));
  delete ts.extends;
  ts.compilerOptions.target = "ES2020";
  fs.writeFileSync(dir + "/tsconfig.json", JSON.stringify(ts));
} else {
  execSync("npm.cmd run build", { cwd: src, stdio: "inherit" });
  copy("dist");
  if (service === "wajik") copy("LICENSE");
  fs.writeFileSync(
    dir + "/index.js",
    'import express from "express"; import app from "./dist/index.js"; export default express().use(app);',
  );
  pkg.scripts = { start: "node index.js" };
  delete pkg.devDependencies;
  pkg.main = "index.js";
}
fs.writeFileSync(dir + "/package.json", JSON.stringify(pkg, null, 2));
fs.writeFileSync(
  dir + "/vercel.json",
  JSON.stringify({ framework: service === "web" ? "nextjs" : "express" }),
);
if (service === "wajik") {
  const { buildSync } = await import("esbuild");
  buildSync({
    entryPoints: [
      import.meta.resolve("sanitize-html").replace(/^file:\/\/\//, ""),
    ],
    platform: "node",
    format: "cjs",
    bundle: true,
    outfile: dir + "/dist/sanitize.cjs",
  });
  const helper = dir + "/dist/helpers/getHTML.js";
  fs.writeFileSync(
    helper,
    fs
      .readFileSync(helper, "utf8")
      .replace('"sanitize-html"', '"../sanitize.cjs"'),
  );
}
