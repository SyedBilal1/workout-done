import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'assets', 'source');
const assetsDir = path.join(root, 'assets');
const soundsDir = path.join(assetsDir, 'sounds');
const storeDir = path.join(assetsDir, 'store');

function createWavBuffer({ tones, sampleRate = 44100 }) {
  const totalSamples = tones.reduce((acc, t) => acc + Math.floor(t.durationSec * sampleRate), 0);
  const dataSize = totalSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (const tone of tones) {
    const count = Math.floor(tone.durationSec * sampleRate);
    for (let i = 0; i < count; i++) {
      const t = i / sampleRate;
      const envIn = Math.min(1, i / (0.008 * sampleRate));
      const envOut = Math.min(1, (count - i) / (0.03 * sampleRate));
      const env = Math.min(envIn, envOut);
      const sample =
        tone.freqHz === 0
          ? 0
          : Math.sin(2 * Math.PI * tone.freqHz * t) * (tone.volume ?? 0.55) * env;
      const int16 = Math.max(-32768, Math.min(32767, Math.round(sample * 32767)));
      buf.writeInt16LE(int16, offset);
      offset += 2;
    }
  }
  return buf;
}

async function renderPng(svgFile, outFile, width, height = width) {
  const svgPath = path.join(srcDir, svgFile);
  const svg = await fs.readFile(svgPath);
  await sharp(svg, { density: 300 }).resize(width, height).png().toFile(outFile);
}

async function main() {
  await fs.mkdir(soundsDir, { recursive: true });
  await fs.mkdir(storeDir, { recursive: true });

  await renderPng('icon.svg', path.join(assetsDir, 'icon.png'), 1024);
  await renderPng('adaptive-foreground.svg', path.join(assetsDir, 'android-icon-foreground.png'), 1024);
  await renderPng('adaptive-background.svg', path.join(assetsDir, 'android-icon-background.png'), 1024);
  await renderPng('monochrome.svg', path.join(assetsDir, 'android-icon-monochrome.png'), 1024);
  await renderPng('adaptive-foreground.svg', path.join(assetsDir, 'splash-icon.png'), 512);
  await renderPng('icon.svg', path.join(assetsDir, 'splash-icon-light.png'), 512);
  await renderPng('monochrome.svg', path.join(assetsDir, 'notification-icon.png'), 96);
  await renderPng('icon.svg', path.join(storeDir, 'play-icon-512.png'), 512);
  await renderPng('feature-graphic.svg', path.join(storeDir, 'feature-graphic-1024x500.png'), 1024, 500);

  const timerComplete = createWavBuffer({
    tones: [
      { freqHz: 784, durationSec: 0.13, volume: 0.55 }, // G5
      { freqHz: 0, durationSec: 0.03 },
      { freqHz: 988, durationSec: 0.13, volume: 0.55 }, // B5
      { freqHz: 0, durationSec: 0.03 },
      { freqHz: 1175, durationSec: 0.28, volume: 0.6 }, // D6
    ],
  });
  const countdownTick = createWavBuffer({
    tones: [{ freqHz: 880, durationSec: 0.07, volume: 0.4 }],
  });

  await fs.writeFile(path.join(soundsDir, 'timer-complete.wav'), timerComplete);
  await fs.writeFile(path.join(soundsDir, 'countdown-tick.wav'), countdownTick);

  console.log('Generated icons, splash, Play graphics, and WAV sound effects.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
