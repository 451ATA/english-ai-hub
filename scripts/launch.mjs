/**
 * One command from a fresh download to an open site:
 *   start.bat (Windows), start.command (macOS, Linux) or npm start
 *
 * It installs the packages, builds the site, opens it in the browser and downloads the AI model
 * while the site is already working. The next starts skip everything that is ready.
 *   --no-ai     do not download the model
 *   --no-open   do not open the browser
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { downloadModel, findModel, whyNoModel } from "./lib/model.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
process.chdir(ROOT);
const args = process.argv.slice(2);
const russian = /^(ru|kk|be|ky|uk)/.test(Intl.DateTimeFormat().resolvedOptions().locale);
const say = (ru, en) => console.log(russian ? ru : en);
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
// With the portable Node.js the word "node" is not known to the system, but some packages call it.
const pathKey = Object.keys(env).find((key) => key.toUpperCase() === "PATH") ?? "PATH";
env[pathKey] = `${dirname(process.execPath)}${delimiter}${env[pathKey] ?? ""}`;
const LOGS = join(ROOT, ".logs");
mkdirSync(LOGS, { recursive: true });

/* ---------- Small helpers ---------- */

/** Run a program quietly. Its output goes to a file and is shown only if it fails. */
function run(title, command, commandArgs, options = {}) {
  const logPath = join(LOGS, `${title}.log`);
  const log = openSync(logPath, "w");
  const started = Date.now();
  const clock =
    process.stdout.isTTY && setInterval(() => process.stdout.write(`\r  ${Math.round((Date.now() - started) / 1000)} s `), 1000);
  return new Promise((resolve, reject) => {
    const child = spawn(command, commandArgs, { cwd: ROOT, env, stdio: ["ignore", log, log], windowsHide: true, ...options });
    const finish = (error) => {
      clearInterval(clock);
      if (clock) process.stdout.write("\r          \r");
      closeSync(log);
      if (!error) return resolve();
      console.error(readFileSync(logPath, "utf8").trim().split("\n").slice(-25).join("\n"));
      reject(error);
    };
    child.on("error", finish);
    child.on("exit", (code) => finish(code ? new Error(`${title}: exit code ${code}`) : null));
  });
}

/** npm that belongs to the Node running this file, so it also works without npm in PATH. */
function npm(npmArgs) {
  const home = dirname(process.execPath);
  const cli = [
    process.env.npm_execpath,
    join(home, "node_modules/npm/bin/npm-cli.js"),
    join(home, "../lib/node_modules/npm/bin/npm-cli.js"),
  ].find((path) => path?.endsWith("npm-cli.js") && existsSync(path));
  return cli
    ? run("install", process.execPath, [cli, ...npmArgs])
    : run("install", "npm", npmArgs, { shell: process.platform === "win32" });
}

function fingerprint(paths) {
  const hash = createHash("sha256");
  const visit = (path) => {
    if (!existsSync(path)) return;
    if (statSync(path).isDirectory()) for (const name of readdirSync(path).sort()) visit(join(path, name));
    else hash.update(path).update(readFileSync(path));
  };
  paths.forEach(visit);
  return hash.digest("hex");
}
const saved = (path) => (existsSync(path) ? readFileSync(path, "utf8") : "");

const isFree = (port) =>
  new Promise((resolve) => {
    const probe = createServer();
    probe.once("error", () => resolve(false));
    probe.listen(port, "127.0.0.1", () => probe.close(() => resolve(true)));
  });

/** Is this very site already answering on the port? */
async function isOurs(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/health`, { signal: AbortSignal.timeout(1500) });
    return (await response.json()).app === "english-ai-hub";
  } catch {
    return false;
  }
}

function openBrowser(url) {
  if (args.includes("--no-open")) return;
  const [command, ...rest] =
    process.platform === "win32" ? ["cmd", "/c", "start", "", url] : process.platform === "darwin" ? ["open", url] : ["xdg-open", url];
  spawn(command, rest, { stdio: "ignore", detached: true, windowsHide: true })
    .on("error", () => {})
    .unref();
}

/* ---------- Steps ---------- */

async function install() {
  const mark = join(ROOT, "node_modules", ".installed");
  const now = fingerprint(["package-lock.json"]);
  if (saved(mark) === now) return;
  say("Устанавливаю сайт, это нужно один раз (около минуты)…", "Installing the site, only needed once (about a minute)…");
  // No package here needs its own install script: everything comes ready to use.
  await npm(["ci", "--include=dev", "--ignore-scripts", "--no-audit", "--no-fund", "--loglevel=error"]);
  writeFileSync(mark, now);
}

async function build() {
  const mark = join(ROOT, ".next", ".built");
  const now = fingerprint([
    "src",
    "public",
    "package-lock.json",
    "next.config.ts",
    "tailwind.config.ts",
    "postcss.config.mjs",
    "tsconfig.json",
  ]);
  if (saved(mark) === now) return;
  say("Собираю сайт (около минуты)…", "Building the site (about a minute)…");
  await run("build", process.execPath, ["node_modules/next/dist/bin/next", "build"]);
  writeFileSync(mark, now);
}

async function serve() {
  let port = Number(process.env.PORT) || 3000;
  while (!(await isFree(port))) port++;
  const log = openSync(join(LOGS, "site.log"), "w");
  // Only this computer can open the site, so Windows does not ask about the firewall.
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
    cwd: ROOT,
    env,
    stdio: ["ignore", log, log],
    windowsHide: true,
  });
  let ended = false;
  server.on("exit", (code) => {
    ended = true;
    console.error(readFileSync(join(LOGS, "site.log"), "utf8").trim().split("\n").slice(-15).join("\n"));
    process.exit(code || 1);
  });
  const stop = () => {
    server.removeAllListeners("exit");
    server.kill();
    process.exit(0);
  };
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, stop);
  while (!ended && !(await isOurs(port))) await new Promise((done) => setTimeout(done, 200));
  return port;
}

async function addModel() {
  if (args.includes("--no-ai") || findModel()) return;
  const reason = whyNoModel();
  if (reason)
    return say(
      `ИИ не скачан: ${reason.ru}. Сайт работает во встроенном режиме.`,
      `No AI model: ${reason.en}. The site works in built-in mode.`,
    );
  say(
    "Скачиваю ИИ. Сайтом уже можно пользоваться, окно не закрывайте.",
    "Downloading the AI. You can already use the site; keep this window open.",
  );
  try {
    await downloadModel({ russian });
    say("ИИ готов и отвечает на сайте.", "The AI is ready and answers on the site.");
  } catch (error) {
    console.error(`\n${error.message}`);
    say(
      "Сайт работает и без него. Скачать ещё раз: запустите этот файл снова.",
      "The site works without it. To try again, start this file once more.",
    );
  }
}

/* ---------- Start ---------- */

try {
  const first = Number(process.env.PORT) || 3000;
  if (await isOurs(first)) {
    say("Сайт уже запущен, открываю его.", "The site is already running, opening it.");
    openBrowser(`http://localhost:${first}`);
    process.exit(0);
  }
  await install();
  await build();
  const url = `http://localhost:${await serve()}`;
  say(`\nСайт открыт: ${url}\nЧтобы выключить его, закройте это окно.\n`, `\nThe site is open: ${url}\nTo stop it, close this window.\n`);
  openBrowser(url);
  await addModel();
} catch (error) {
  console.error(`\n${error.message}`);
  say("Не получилось. Подробности в папке .logs", "It did not work. See the .logs folder for details.");
  process.exit(1);
}
