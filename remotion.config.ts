/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import fs from "node:fs";
import path from "node:path";
import { Config } from "@remotion/cli/config";

const AUDIO_EXT_RE = /\.(mp3|wav|m4a|ogg|aac)$/i;
const FALLBACK_DIR = path.resolve(process.cwd(), ".cache", "audio-fallbacks");

function createSilentWavBuffer(durationSec = 1, sampleRate = 22050): Buffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const numSamples = Math.max(1, Math.floor(durationSec * sampleRate));
  const dataSize = numSamples * numChannels * (bitsPerSample / 8);
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), 28);
  buffer.writeUInt16LE(numChannels * (bitsPerSample / 8), 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  return buffer;
}

function createSilentMp3Buffer(frameCount = 10): Buffer {
  const frameSize = 417;
  const frame = Buffer.alloc(frameSize);
  frame[0] = 0xff;
  frame[1] = 0xfb;
  frame[2] = 0x90;
  frame[3] = 0xc4;
  return Buffer.concat(Array.from({ length: frameCount }, () => frame));
}

function getSilentFallbackPath(ext: string): string {
  fs.mkdirSync(FALLBACK_DIR, { recursive: true });
  const isMp3 = ext === "mp3";
  const fallbackFile = path.join(FALLBACK_DIR, isMp3 ? "silent.mp3" : "silent.wav");

  if (!fs.existsSync(fallbackFile)) {
    fs.writeFileSync(
      fallbackFile,
      isMp3 ? createSilentMp3Buffer() : createSilentWavBuffer()
    );
  }

  return fallbackFile;
}

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

Config.overrideBundlerConfig((currentConfiguration) => {
  const warnedMissing = new Set<string>();

  const missingAudioFallbackPlugin = {
    name: "missing-audio-fallback",
    apply(compiler: {
      hooks: {
        normalModuleFactory: {
          tap: (
            name: string,
            cb: (nmf: {
              hooks: {
                beforeResolve: {
                  tap: (
                    tapName: string,
                    handler: (resolveData?: {
                      request?: string;
                      context?: string;
                    }) => void
                  ) => void;
                };
              };
            }) => void
          ) => void;
        };
      };
    }) {
      compiler.hooks.normalModuleFactory.tap("missing-audio-fallback", (nmf) => {
        nmf.hooks.beforeResolve.tap("missing-audio-fallback", (resolveData) => {
          if (
            !resolveData ||
            typeof resolveData.request !== "string" ||
            typeof resolveData.context !== "string"
          ) {
            return;
          }

          const cleanRequest = resolveData.request.split(/[?#]/)[0];
          const match = cleanRequest.match(AUDIO_EXT_RE);
          if (!match || !cleanRequest.startsWith(".")) {
            return;
          }

          const resolvedPath = path.resolve(resolveData.context, cleanRequest);
          if (fs.existsSync(resolvedPath)) {
            return;
          }

          const relPath = path.relative(process.cwd(), resolvedPath);
          if (!warnedMissing.has(relPath)) {
            warnedMissing.add(relPath);
            console.warn(
              `[audio-fallback] Missing audio file "${relPath}" — using temporary silent fallback from .cache/audio-fallbacks (src/ is untouched).`
            );
          }

          resolveData.request = getSilentFallbackPath(match[1].toLowerCase());
        });
      });
    },
  };

  return {
    ...currentConfiguration,
    plugins: [...(currentConfiguration.plugins ?? []), missingAudioFallbackPlugin],
  };
});
