/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import fs from "node:fs";
import path from "node:path";
import { Config } from "@remotion/cli/config";

const AUDIO_EXTENSIONS = ["wav", "mp3", "m4a", "ogg", "aac"] as const;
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

/**
 * Scans `src/` for all audio files and produces a deterministic fingerprint
 * (path + size + mtime). Attaching this to the bundler plugin ensures Remotion's
 * persistent cache (`node_modules/.cache/webpack`) automatically invalidates
 * whenever any local audio file is added, replaced, renamed, or deleted.
 */
function getAudioAssetsFingerprint(rootDir: string): string {
  const srcDir = path.join(rootDir, "src");
  if (!fs.existsSync(srcDir)) {
    return "no-src";
  }

  const entries: string[] = [];
  const walk = (dir: string) => {
    let items: fs.Dirent[];
    try {
      items = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const item of items) {
      const fullPath = path.join(dir, item.name);
      if (item.isDirectory()) {
        if (item.name === "node_modules" || item.name.startsWith(".")) {
          continue;
        }
        walk(fullPath);
      } else if (item.isFile() && AUDIO_EXT_RE.test(item.name)) {
        try {
          const stat = fs.statSync(fullPath);
          const rel = path.relative(rootDir, fullPath).replace(/\\/g, "/");
          entries.push(`${rel}:${stat.size}:${Math.floor(stat.mtimeMs)}`);
        } catch {
          // Ignore transient unreadable file
        }
      }
    }
  };

  walk(srcDir);
  entries.sort();
  return entries.join("|") || "no-audio";
}

/**
 * Finds a real audio file matching the requested base name with ANY supported
 * audio extension (.wav, .mp3, .m4a, .ogg, .aac), case-insensitively.
 * Also treats `voiceover` and `narration` as aliases in the same folder.
 * If multiple extensions exist for the same base name (e.g., an old `.mp3`
 * next to a newly added `.wav`), picks the most recently modified file.
 */
function findMatchingAudioFile(resolvedPath: string): {
  file: string;
  duplicates: string[];
} | null {
  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    return null;
  }

  const baseName = path.basename(resolvedPath, path.extname(resolvedPath));
  const lowerBase = baseName.toLowerCase();
  const lowerBases = new Set([lowerBase]);
  if (lowerBase === "voiceover") {
    lowerBases.add("narration");
  } else if (lowerBase === "narration") {
    lowerBases.add("voiceover");
  }

  const allowedExts = new Set<string>(AUDIO_EXTENSIONS);
  let dirEntries: string[];
  try {
    dirEntries = fs.readdirSync(dir);
  } catch {
    return null;
  }

  const matches: Array<{ fullPath: string; mtimeMs: number; extRank: number }> = [];

  for (const entry of dirEntries) {
    const ext = path.extname(entry).slice(1).toLowerCase();
    if (!allowedExts.has(ext)) {
      continue;
    }
    const entryBase = path.basename(entry, path.extname(entry)).toLowerCase();
    if (!lowerBases.has(entryBase)) {
      continue;
    }
    const fullPath = path.join(dir, entry);
    try {
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) {
        continue;
      }
      matches.push({
        fullPath,
        mtimeMs: stat.mtimeMs,
        extRank: AUDIO_EXTENSIONS.indexOf(ext as (typeof AUDIO_EXTENSIONS)[number]),
      });
    } catch {
      // Ignore unreadable entry
    }
  }

  if (matches.length === 0) {
    return null;
  }

  // Prefer the most recently modified file if multiple extensions exist for the same name;
  // break exact-timestamp ties by AUDIO_EXTENSIONS order.
  matches.sort((a, b) => {
    if (b.mtimeMs !== a.mtimeMs) {
      return b.mtimeMs - a.mtimeMs;
    }
    return a.extRank - b.extRank;
  });

  return {
    file: matches[0].fullPath,
    duplicates: matches.slice(1).map((m) => m.fullPath),
  };
}

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

Config.overrideBundlerConfig((currentConfiguration) => {
  const warnedMissing = new Set<string>();
  const loggedLoaded = new Set<string>();
  const audioAssetsFingerprint = getAudioAssetsFingerprint(process.cwd());

  const audioAssetResolverPlugin = {
    name: "audio-asset-resolver",
    // Included in Remotion's bundler config hash so adding/replacing local audio
    // files automatically invalidates stale `node_modules/.cache/webpack` entries.
    audioAssetsFingerprint,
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
      compiler.hooks.normalModuleFactory.tap("audio-asset-resolver", (nmf) => {
        nmf.hooks.beforeResolve.tap("audio-asset-resolver", (resolveData) => {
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
          const matched = findMatchingAudioFile(resolvedPath);

          if (matched) {
            const relFile = path.relative(process.cwd(), matched.file);
            if (!loggedLoaded.has(relFile)) {
              loggedLoaded.add(relFile);
              const sizeKb = (fs.statSync(matched.file).size / 1024).toFixed(1);
              console.log(`[audio-resolver] Loaded real audio: "${relFile}" (${sizeKb} KB)`);
              if (matched.duplicates.length > 0) {
                const dupList = matched.duplicates
                  .map((d) => path.relative(process.cwd(), d))
                  .join(", ");
                console.warn(
                  `[audio-resolver] Multiple extensions found for "${path.basename(
                    resolvedPath,
                    path.extname(resolvedPath)
                  )}" — using newest "${relFile}" (ignored older: ${dupList}).`
                );
              }
            }

            if (matched.file !== resolvedPath) {
              resolveData.request = matched.file;
            }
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
    plugins: [...(currentConfiguration.plugins ?? []), audioAssetResolverPlugin],
  };
});
