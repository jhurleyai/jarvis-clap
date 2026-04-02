const { execSync, spawn } = require("child_process");
const path = require("path");

const DEFAULT_SOUND = path.join(__dirname, "..", "sounds", "welcome.mp3");

function activate(soundFile) {
  const audio = soundFile || DEFAULT_SOUND;

  console.log("\n  🎯 DOUBLE CLAP — activating JARVIS\n");

  // Set volume and play sound
  spawn("osascript", [
    "-e", "set volume output volume 80",
    "-e", `do shell script "afplay '${audio}'"`,
  ], { stdio: "ignore" });

  // Open Terminal
  spawn("open", ["-a", "Terminal"], { stdio: "ignore" });
}

module.exports = { activate, DEFAULT_SOUND };
