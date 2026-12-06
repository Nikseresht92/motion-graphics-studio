import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

/**
 * Build a valid silent 16-bit mono PCM WAV buffer in pure Node.js.
 */
function createSilentWavBuffer(durationSec = 1, sampleRate = 22050) {
  const numChannels = 1;
  const bitsPerSample = 16;
  const numSamples = Math.max(1, Math.floor(durationSec * sampleRate));
  const dataSize = numSamples * numChannels * (bitsPerSample / 8);
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), 28);
  buffer.writeUInt16LE(numChannels * (bitsPerSample / 8), 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  // Remaining bytes are already zeroed (silence)

  return buffer;
}

/**
 * Minimal valid silent MPEG-1 Layer III (44.1kHz, 128kbps, mono) frames fallback
 * when ffmpeg is unavailable.
 */
function createSilentMp3FallbackBuffer(frameCount = 10) {
  // Header: 0xFF 0xFB 0x90 0xC4 -> MPEG1, Layer III, no CRC, 128kbps, 44.1kHz, mono
  // Frame size = floor(144 * 128000 / 44100) = 417 bytes
  const frameSize = 417;
  const frame = Buffer.alloc(frameSize);
  frame[0] = 0xff;
  frame[1] = 0xfb;
  frame[2] = 0x90;
  frame[3] = 0xc4;
  return Buffer.concat(Array.from({ length: frameCount }, () => frame));
}

const REQUIRED_ASSETS = [
  {
    relPath: 'src/assets/audio/sfx/whoosh.mp3',
    type: 'mp3',
    ffmpegInput: 'anoisesrc=d=0.6:c=pink:a=0.35',
    ffmpegFilter: 'bandpass=f=700:w=500,afade=t=in:st=0:d=0.18,afade=t=out:st=0.22:d=0.38',
  },
  {
    relPath: 'src/assets/audio/sfx/pop.mp3',
    type: 'mp3',
    ffmpegInput: 'aevalsrc=0.5*sin(2*PI*(320+520*t)*t)*exp(-22*t):d=0.18:s=44100',
  },
  {
    relPath: 'src/assets/audio/sfx/alert.mp3',
    type: 'mp3',
    ffmpegInput: 'aevalsrc=0.4*(sin(2*PI*520*t)+0.5*sin(2*PI*780*t))*exp(-8*t):d=0.35:s=44100',
  },
  {
    relPath: 'src/assets/audio/sfx/ding.mp3',
    type: 'mp3',
    ffmpegInput: 'aevalsrc=0.45*(sin(2*PI*1046.5*t)+0.4*sin(2*PI*1568*t)+0.2*sin(2*PI*2093*t))*exp(-5*t):d=0.7:s=44100',
  },
  {
    relPath: 'src/assets/audio/bgm/curious-circuits.mp3',
    type: 'mp3',
    ffmpegInput: 'aevalsrc=0.18*(sin(2*PI*220*t)+0.6*sin(2*PI*261.63*t)+0.5*sin(2*PI*329.63*t)+0.35*sin(2*PI*440*t))*(0.85+0.15*sin(2*PI*0.5*t)):d=12:s=44100',
    ffmpegFilter: 'lowpass=f=900,afade=t=in:st=0:d=0.5,afade=t=out:st=11.5:d=0.5',
  },
  {
    relPath: 'src/reels/reel-gps/voiceover.wav',
    type: 'wav',
  },
  {
    relPath: 'src/reels/reel-battery/voiceover.wav',
    type: 'wav',
  },
  {
    relPath: 'src/reels/reel-wireless-charging/voiceover.wav',
    type: 'wav',
  },
  {
    relPath: 'src/reels/reel-capacitive-touch/voiceover.wav',
    type: 'wav',
  },
];

function createMissingMp3(fullPath, asset) {
  const args = ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', asset.ffmpegInput];
  if (asset.ffmpegFilter) {
    args.push('-af', asset.ffmpegFilter);
  }
  args.push('-b:a', '96k', fullPath);

  try {
    execFileSync('ffmpeg', args, { stdio: 'ignore' });
  } catch {
    fs.writeFileSync(fullPath, createSilentMp3FallbackBuffer());
  }
}

export function ensureAudioAssets() {
  const created = [];

  for (const asset of REQUIRED_ASSETS) {
    const fullPath = path.join(PROJECT_ROOT, asset.relPath);
    if (fs.existsSync(fullPath)) {
      continue;
    }

    fs.mkdirSync(path.dirname(fullPath), { recursive: true });

    if (asset.type === 'wav') {
      fs.writeFileSync(fullPath, createSilentWavBuffer(1, 22050));
    } else {
      createMissingMp3(fullPath, asset);
    }

    created.push(asset.relPath);
  }

  if (created.length > 0) {
    console.log(
      `[ensure-audio-assets] Created missing placeholder audio: ${created.join(', ')}`
    );
  }

  return created;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  ensureAudioAssets();
}
