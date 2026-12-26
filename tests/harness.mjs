/* Tiny shared test harness */
import { createRequire } from "module"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const req = createRequire(import.meta.url), here = path.dirname(fileURLToPath(import.meta.url)), L = f => req(path.join(here, "../lab", f));
export const count = { ok: 0, bad: 0 }; const T = (n, c, x) => { if (c) count.ok++; else { count.bad++; console.log("FAIL", n, x ?? ""); } };
const near = (n, a, b, tol = 1e-8) => T(n, Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} vs ${b}`), throws = (n, f, re) => { try { f(); T(n, false, "did not refuse"); } catch (e) { T(n, !re || re.test(e.message), e.message); } };
export { T, near, throws, L, here };
