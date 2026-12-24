// Fails on every warning the editor would show: TypeScript, Next.js's own TypeScript plugin (for example
// 71007, a function prop on a "use client" file) and Tailwind's "can be written as" for class names.
// Neither `tsc --noEmit` nor `next build` reports the last two.
import { readFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const { createTSPlugin } = require("next/dist/server/typescript");

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..").replaceAll("\\", "/");
const config = ts.getParsedCommandLineOfConfigFile(`${root}/tsconfig.json`, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });

const host = {
  getScriptFileNames: () => config.fileNames,
  getScriptVersion: () => "0",
  getScriptSnapshot: (file) => (ts.sys.fileExists(file) ? ts.ScriptSnapshot.fromString(ts.sys.readFile(file)) : undefined),
  getCurrentDirectory: () => root,
  getCompilationSettings: () => config.options,
  getDefaultLibFileName: ts.getDefaultLibFilePath,
  fileExists: ts.sys.fileExists,
  readFile: ts.sys.readFile,
  readDirectory: ts.sys.readDirectory,
  directoryExists: ts.sys.directoryExists,
  getDirectories: ts.sys.getDirectories,
};

const service = createTSPlugin({ typescript: ts }).create({
  languageService: ts.createLanguageService(host),
  languageServiceHost: host,
  project: { getCurrentDirectory: () => root, projectService: { logger: { info: () => {} } } },
  config: {},
});

// .next holds generated types; only our own files are checked.
const files = config.fileNames.filter((file) => !/\/(node_modules|\.next)\//.test(file));
const found = files.flatMap((file) => [...service.getSyntacticDiagnostics(file), ...service.getSemanticDiagnostics(file)]);

for (const d of found) {
  const at = d.file ? d.file.getLineAndCharacterOfPosition(d.start ?? 0) : null;
  const where = d.file ? `${path.relative(root, d.file.fileName)}:${at.line + 1}:${at.character + 1}` : "tsconfig";
  console.error(`${where} [${d.code}] ${ts.flattenDiagnosticMessageText(d.messageText, "\n")}`);
}
// ---------------------------------------------------------------- Tailwind class names

const { __unstable__loadDesignSystem } = require("tailwindcss");
const tailwindDir = path.dirname(require.resolve("tailwindcss/package.json"));
const design = await __unstable__loadDesignSystem(readFileSync(`${root}/app/globals.css`, "utf8"), {
  base: `${root}/app`,
  loadStylesheet: async (id, base) => {
    const file = id === "tailwindcss" ? path.join(tailwindDir, "index.css") : path.resolve(base, id);
    return { path: file, base: path.dirname(file), content: readFileSync(file, "utf8") };
  },
});

/** The longer-than-needed spelling of a class name, or null when there is nothing to change. */
const known = new Map();
function preferred(name) {
  if (!known.has(name)) {
    // Ordinary words in a string are not class names: only what Tailwind can turn into CSS counts.
    const [better] = design.candidatesToCss([name])[0] === null ? [name] : design.canonicalizeCandidates([name], { rem: 16 });
    known.set(name, better === name ? null : better);
  }
  return known.get(name);
}

let classes = 0;
for (const file of files) {
  const source = ts.createSourceFile(file, ts.sys.readFile(file), ts.ScriptTarget.Latest, true);
  const visit = (node) => {
    // Plain strings and every literal part of a template.
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      for (const name of node.text.split(/\s+/).filter(Boolean)) {
        const better = preferred(name);
        if (!better) continue;
        classes++;
        const { line } = source.getLineAndCharacterOfPosition(node.getStart());
        console.error(`${path.relative(root, file)}:${line + 1} The class \`${name}\` can be written as \`${better}\``);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

console.log(`${files.length} files checked, ${found.length + classes} problem(s).`);
process.exitCode = found.length + classes ? 1 : 0;
