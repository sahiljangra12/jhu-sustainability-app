import globals from "globals";
const rules = { "no-undef": "error", "no-unused-vars": ["warn", { args: "none", caughtErrors: "none" }], "no-dupe-keys": "error", "no-unreachable": "error", "no-const-assign": "error", "no-redeclare": "error", "no-self-assign": "error", "no-cond-assign": "off", "use-isnan": "error", "valid-typeof": "error", "no-eval": "error", "no-implied-eval": "error" };
export default [
  { ignores: ["vendor/**", "node_modules/**", "tests/out/**"] },
  { files: ["js/**/*.js", "lab/**/*.js", "campus/**/*.js"], languageOptions: { sourceType: "module", globals: { ...globals.browser, L: "readonly", module: "readonly", require: "readonly" } }, rules },
  { files: ["js/{app,data,config,boot,shell}.js", "lab/{factors,impact}.js"], languageOptions: { sourceType: "script", globals: { ...globals.browser, L: "readonly", module: "readonly", require: "readonly" } }, rules },
  { files: ["sw.js"], languageOptions: { sourceType: "script", globals: { ...globals.serviceworker } }, rules },
  { files: ["tests/**/*.mjs", "scripts/**/*.mjs", "*.mjs"], languageOptions: { globals: { ...globals.node } }, rules }
];
