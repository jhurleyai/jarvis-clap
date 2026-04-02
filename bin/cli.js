#!/usr/bin/env node

const ClapDetector = require("../lib/detector");
const { activate, DEFAULT_SOUND } = require("../lib/trigger");
const service = require("../lib/service");

const command = process.argv[2];

// --- Subcommands ---
if (command === "install") {
  service.install();
  process.exit(0);
}

if (command === "uninstall") {
  service.uninstall();
  process.exit(0);
}

if (command === "status") {
  service.status();
  process.exit(0);
}

if (command === "help" || command === "--help" || command === "-h") {
  console.log(`
  🤖 JARVIS — double-clap activated Terminal opener

  Usage:
    jarvis              Start listening (foreground)
    jarvis install      Install as a login service (auto-start)
    jarvis uninstall    Remove the login service
    jarvis status       Check if JARVIS is running

  Options:
    --threshold <n>     Clap sensitivity 0.0–1.0 (default: 0.35)
    --sound <path>      Custom sound file to play

  Requirements:
    brew install sox
  `);
  process.exit(0);
}

// --- Parse flags ---
const args = process.argv.slice(2);
let threshold = 0.35;
let soundFile = DEFAULT_SOUND;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--threshold" && args[i + 1]) {
    threshold = parseFloat(args[i + 1]);
    i++;
  }
  if (args[i] === "--sound" && args[i + 1]) {
    soundFile = args[i + 1];
    i++;
  }
}

// --- Start listening ---
console.log("");
console.log("  🤖 JARVIS online. Listening for double clap...");
console.log(`     Threshold: ${threshold}`);
console.log(`     Sound:     ${soundFile}`);
console.log(`     Stop:      Ctrl+C`);
console.log("");

const detector = new ClapDetector({ threshold });

detector.onDoubleClap(() => {
  activate(soundFile);
});

detector.start();

process.on("SIGINT", () => {
  detector.stop();
  console.log("\n  🤖 JARVIS offline.\n");
  process.exit(0);
});

process.on("SIGTERM", () => {
  detector.stop();
  process.exit(0);
});
