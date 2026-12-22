// Run: node --experimental-strip-types scripts/check-chat.mjs
import assert from "node:assert/strict";
import { answer, FALLBACK } from "../src/data/chatKnowledge.ts";

const cases = [
  ["What has Mansi built?", "Main projects"],
  ["What is Mansi's strongest project?", "A good one"],
  ["tell me about dataguard", "DataGuard validates"],
  ["What's Mansi's backend experience?", "Backend is"],
  ["work expereince?", "Research Assistant at"],
  ["Where did Mansi study?", "M.S. in Computer"],
  ["what skils does mansi have", "Languages:"],
  ["How can I reach Mansi?", "Email "],
  ["who is mansi", "Mansi Aher is"],
  ["Does Mansi need visa sponsorship to work?", FALLBACK],
  ["What is Mansi's favorite food?", FALLBACK],
  ["asdfgh", FALLBACK],
  ["Does Mansi know React?", "Languages:"],
  ["Does Mansi know C++?", "Languages:"],
  ["What accuracy did the leak detector get?", "Mansi's M.S. thesis"],
  ["Hi, how can I reach Mansi?", "Email "],
  ["Hello! What are Mansi's skills?", "Languages:"],
  ["What were the projects?", "Main projects"],
  ["Is there a résumé?", "You can download"],
  ["Tell me about Mansi", "Mansi Aher is"],
  ["What does Mansi do?", "Mansi Aher is"],
  ["Where is Mansi?", "Mansi is based"],
  ["Tell me about the thesis", "Mansi's M.S. thesis"],
  ["Has Mansi used Docker?", "Languages:"],
  ["Do you have a github?", "Email "],
];
const wrong = cases.filter(([q, start]) => !answer(q).startsWith(start)).map(([q]) => `${q} -> ${answer(q).slice(0, 60)}`);
assert.deepEqual(wrong, []);
console.log(`${cases.length} questions OK`);
