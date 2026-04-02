const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const LABEL = "com.jarvis.clapdetector";
const PLIST_DIR = path.join(os.homedir(), "Library", "LaunchAgents");
const PLIST_PATH = path.join(PLIST_DIR, `${LABEL}.plist`);
const LOG_PATH = path.join(os.homedir(), "jarvis-clap.log");

function getNodePath() {
  return process.execPath;
}

function getCliPath() {
  return path.join(__dirname, "..", "bin", "cli.js");
}

function install() {
  const nodePath = getNodePath();
  const cliPath = getCliPath();

  const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>${LABEL}</string>
    <key>ProgramArguments</key>
    <array>
        <string>${nodePath}</string>
        <string>${cliPath}</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>${LOG_PATH}</string>
    <key>StandardErrorPath</key>
    <string>${LOG_PATH}</string>
</dict>
</plist>`;

  fs.mkdirSync(PLIST_DIR, { recursive: true });
  fs.writeFileSync(PLIST_PATH, plist);

  // Unload first in case it's already installed
  try { execFileSync("launchctl", ["unload", PLIST_PATH], { stdio: "ignore" }); } catch {}
  execFileSync("launchctl", ["load", PLIST_PATH]);

  console.log("");
  console.log("  ✅ JARVIS installed as a login service!");
  console.log("");
  console.log(`  Logs:       ${LOG_PATH}`);
  console.log(`  Plist:      ${PLIST_PATH}`);
  console.log(`  Uninstall:  jarvis uninstall`);
  console.log("");
  console.log("  ⚠️  macOS will ask for Microphone permission — click Allow.");
  console.log("");
}

function uninstall() {
  try { execFileSync("launchctl", ["unload", PLIST_PATH], { stdio: "ignore" }); } catch {}
  try { fs.unlinkSync(PLIST_PATH); } catch {}
  console.log("  ✅ JARVIS service removed.");
}

function status() {
  try {
    const out = execFileSync("launchctl", ["list"], { encoding: "utf-8" });
    const line = out.split("\n").find((l) => l.includes(LABEL));
    if (line) {
      const pid = line.split("\t")[0];
      console.log(`  🤖 JARVIS is running (PID ${pid})`);
    } else {
      console.log("  💤 JARVIS is not running.");
    }
  } catch {
    console.log("  💤 JARVIS is not running.");
  }
}

module.exports = { install, uninstall, status, PLIST_PATH, LOG_PATH };
