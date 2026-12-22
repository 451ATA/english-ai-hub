/**
 * Download the local model and check that it answers.
 *   npm run ai:setup            the model that suits this computer
 *   npm run ai:setup -- small   the smaller one, 1.2 GB
 *   npm run ai:check            only the check, downloads nothing
 */
import { DEFAULT_MODEL, downloadModel, findModel, MODEL_DIR, MODELS, whyNoModel } from "./lib/model.mjs";

const args = process.argv.slice(2);
const wanted = args.find((a) => !a.startsWith("--"));

let modelPath = findModel();
if (args.includes("--check")) {
  if (!modelPath) {
    console.error("No model yet. Download one with: npm run ai:setup");
    process.exit(1);
  }
} else {
  const model = wanted ? MODELS.find((m) => m.id === wanted) : DEFAULT_MODEL;
  if (!model) {
    console.error(`Unknown model "${wanted}". Choose one of: ${MODELS.map((m) => m.id).join(", ")}`);
    process.exit(1);
  }
  const problem = whyNoModel(model);
  if (problem) {
    console.error(`${model.name} will not work here: ${problem.en}.`);
    process.exit(1);
  }
  console.log(`${model.name}, ${(model.size / 1e9).toFixed(1)} GB, license ${model.license}`);
  console.log(`From https://huggingface.co/${model.repo}\nTo   ${MODEL_DIR}\n`);
  try {
    modelPath = await downloadModel({ model });
  } catch (error) {
    console.error(`\n${error.message}`);
    process.exit(1);
  }
}

console.log(`\nChecking ${modelPath}`);
let llamaModule;
try {
  llamaModule = await import("node-llama-cpp");
} catch (error) {
  console.error(`The AI engine is not installed. Run: npm install\n${error?.message ?? error}`);
  process.exit(1);
}
const { getLlama, LlamaChatSession, resolveChatWrapper } = llamaModule;
const llama = await getLlama({ gpu: process.env.LOCAL_AI_GPU === "auto" ? "auto" : false, build: "never", logLevel: "error" });
const model = await llama.loadModel({ modelPath });
const context = await model.createContext({ contextSize: 2048 });
const session = new LlamaChatSession({
  contextSequence: context.getSequence(),
  chatWrapper: resolveChatWrapper(model, { customWrapperSettings: { qwen: { thoughts: "discourage" }, gemma4: { reasoning: false } } }),
});

const asked = Date.now();
let first = 0;
let tokens = 0;
const answer = await session.prompt("Correct this sentence and explain the mistake in one sentence: She go to school every day.", {
  maxTokens: 80,
  temperature: 0,
  onToken: (part) => {
    first ||= Date.now();
    tokens += part.length;
  },
});
console.log(answer);
console.log(
  `\nFirst word after ${((first - asked) / 1000).toFixed(1)} s, then ${(tokens / ((Date.now() - first) / 1000)).toFixed(0)} tokens a second (${llama.gpu || "processor"})`,
);
console.log("The AI works. The site finds it by itself.");
process.exit(0);
