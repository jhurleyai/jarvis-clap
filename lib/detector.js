const { spawn } = require("child_process");
const path = require("path");

const DEFAULTS = {
  threshold: 0.35,
  doubleMinGap: 0.1,
  doubleMaxGap: 0.5,
  cooldown: 10,
  sampleRate: 44100,
  blockSize: 2048,
};

class ClapDetector {
  constructor(opts = {}) {
    this.config = { ...DEFAULTS, ...opts };
    this.lastClapTime = 0;
    this.listening = true;
    this.onDoubleClapCallback = null;
    this.recorder = null;
  }

  onDoubleClap(fn) {
    this.onDoubleClapCallback = fn;
  }

  start() {
    const { sampleRate, blockSize } = this.config;

    // Use sox's `rec` to capture raw 16-bit PCM from the default input
    this.recorder = spawn("rec", [
      "-q",              // quiet
      "-t", "raw",       // raw PCM output
      "-b", "16",        // 16-bit
      "-e", "signed",    // signed integers
      "-c", "1",         // mono
      "-r", String(sampleRate),
      "-",               // pipe to stdout
    ], { stdio: ["ignore", "pipe", "ignore"] });

    this.recorder.on("error", (err) => {
      if (err.code === "ENOENT") {
        console.error("\n  ❌ 'sox' is required but not found.");
        console.error("     Install it with: brew install sox\n");
        process.exit(1);
      }
      throw err;
    });

    const bytesPerBlock = blockSize * 2; // 16-bit = 2 bytes per sample
    let buffer = Buffer.alloc(0);

    this.recorder.stdout.on("data", (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);

      while (buffer.length >= bytesPerBlock) {
        const block = buffer.subarray(0, bytesPerBlock);
        buffer = buffer.subarray(bytesPerBlock);
        this._processBlock(block);
      }
    });

    this.recorder.on("close", (code) => {
      if (code && code !== 0) {
        console.error(`  rec exited with code ${code}`);
      }
    });
  }

  _processBlock(block) {
    if (!this.listening) return;

    // Find peak amplitude (normalised 0–1)
    let peak = 0;
    for (let i = 0; i < block.length; i += 2) {
      const sample = Math.abs(block.readInt16LE(i)) / 32768;
      if (sample > peak) peak = sample;
    }

    if (peak < this.config.threshold) return;

    const now = Date.now() / 1000;
    const gap = now - this.lastClapTime;

    if (gap >= this.config.doubleMinGap && gap <= this.config.doubleMaxGap) {
      // Double clap!
      this.lastClapTime = 0;
      this._trigger();
    } else {
      this.lastClapTime = now;
    }
  }

  _trigger() {
    this.listening = false;

    if (this.onDoubleClapCallback) {
      this.onDoubleClapCallback();
    }

    setTimeout(() => {
      this.listening = true;
      console.log("  🤖 Listening again...");
    }, this.config.cooldown * 1000);
  }

  stop() {
    if (this.recorder) {
      this.recorder.kill();
      this.recorder = null;
    }
  }
}

module.exports = ClapDetector;
