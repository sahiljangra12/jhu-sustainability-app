/* Runs the study-size simulation away from the page, so scrolling and typing stay smooth. */
self.importScripts("stats.js", "rules.js", "pcore.js");
self.onmessage = e => { try { self.postMessage({ done: self.GJPilotCore.planner(e.data, p => self.postMessage({ p })) }); } catch (x) { self.postMessage({ error: x.message }); } };
