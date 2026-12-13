import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { GoogleGenAI } from '@google/genai';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const execFileAsync = promisify(execFile);

let cachedTtsAi = null;

export function hasUsableGeminiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return false;
  const trimmed = key.trim();
  if (!trimmed || trimmed === 'MY_GEMINI_API_KEY' || trimmed.includes('PLACEHOLDER')) {
    return false;
  }
  return true;
}

function getTtsAi() {
  if (!hasUsableGeminiKey()) {
    throw new Error(
      'GEMINI_API_KEY is not configured in the server environment. Please attach a Gemini API key in Settings > Secrets to synthesize with Gemini TTS (Nika).'
    );
  }
  if (!cachedTtsAi) {
    // speechMetadata and speechConfig require v1beta (SDK 3.0+ defaults to v1).
    cachedTtsAi = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsAi;
}

/**
 * Natural colloquial Tehran Persian script for Gemini 3.8 TTS (Nika voice).
 */
export const GEMINI_PERSIAN_SEGMENTS = [
  { id: 'v1', startSec: 0.0, endSec: 2.7, text: 'تا حالا ویس خودت رو گوش دادی و گفتی این واقعاً صدای منه؟' },
  { id: 'v2', startSec: 2.7, endSec: 5.1, text: 'نه میکروفون گوشی خرابه، نه صدات عوض شده!' },
  { id: 'v3', startSec: 5.1, endSec: 8.0, text: 'مقصر اصلی، استخوان‌های جمجمه خودته!' },
  { id: 'v4', startSec: 8.0, endSec: 10.7, text: 'وقتی حرف می‌زنی، بخشی از صدات از راه هوا بیرون میاد،' },
  { id: 'v5', startSec: 10.7, endSec: 13.5, text: 'می‌چرخه و از پرده گوش وارد حلزون شنوایی میشه.' },
  { id: 'v6', startSec: 13.5, endSec: 16.0, text: 'این دقیقاً همون صداییه که میکروفون و بقیه می‌شنون.' },
  { id: 'v7', startSec: 16.0, endSec: 18.8, text: 'اما هم‌زمان، لرزش صدا مستقیم از فک و جمجمه رد میشه،' },
  { id: 'v8', startSec: 18.8, endSec: 21.6, text: 'و از داخل سر به گوش داخلی می‌رسه!' },
  { id: 'v9', startSec: 21.6, endSec: 24.4, text: 'استخوان‌ها فرکانس‌های بم رو به‌شدت تقویت می‌کنن؛' },
  { id: 'v10', startSec: 24.4, endSec: 27.0, text: 'برای همین تو سر خودت، صدات گرم‌تر و عمیق‌تره.' },
  { id: 'v11', startSec: 27.0, endSec: 29.9, text: 'حالا وقتی ویس خودت رو پلی می‌کنی،' },
  { id: 'v12', startSec: 29.9, endSec: 32.8, text: 'این لایه استخوانی و بم یک‌دفعه کاملاً حذف میشه!' },
  { id: 'v13', startSec: 32.8, endSec: 36.0, text: 'مغزت فقط صدای هواییِ نازک‌تر رو می‌شنوه و حس غریبگی می‌کنه.' },
  { id: 'v14', startSec: 36.0, endSec: 39.2, text: 'خبر خوب؟ بقیه از روز اول تو رو همین‌جوری می‌شنیدن!' },
  { id: 'v15', startSec: 39.2, endSec: 44.0, text: 'کاملاً طبیعیه؛ فقط مغزت برای اولین بار صدای واقعی‌ت رو از بیرون می‌شنوه.' },
];

export const STANDARD_PERSIAN_SEGMENTS = [
  { id: 'v1', startSec: 0.0, endSec: 2.7, rate: '+2%', text: 'تا حالا صدای خودت را در پیام صوتی شنیدی؟' },
  { id: 'v2', startSec: 2.7, endSec: 5.1, rate: '+2%', text: 'نه میکروفون خراب است، نه صدایت عوض شده!' },
  { id: 'v3', startSec: 5.1, endSec: 8.0, rate: '+0%', text: 'مقصر اصلی، استخوان‌های جمجمه است!' },
  { id: 'v4', startSec: 8.0, endSec: 10.7, rate: '+3%', text: 'وقتی حرف می‌زنی، بخشی از صدا از هوا می‌گذرد،' },
  { id: 'v5', startSec: 10.7, endSec: 13.5, rate: '+2%', text: 'و از پرده گوش وارد حلزون شنوایی می‌شود.' },
  { id: 'v6', startSec: 13.5, endSec: 16.0, rate: '+2%', text: 'این دقیقاً صدایی است که بقیه می‌شنوند.' },
  { id: 'v7', startSec: 16.0, endSec: 18.8, rate: '+3%', text: 'اما هم‌زمان، لرزش صدا از فک و جمجمه رد می‌شود،' },
  { id: 'v8', startSec: 18.8, endSec: 21.6, rate: '+0%', text: 'و مستقیم از داخل سر به گوش می‌رسد!' },
  { id: 'v9', startSec: 21.6, endSec: 24.4, rate: '+0%', text: 'استخوان‌ها فرکانس‌های بم را تقویت می‌کنند؛' },
  { id: 'v10', startSec: 24.4, endSec: 27.0, rate: '+2%', text: 'برای همین صدایت گرم‌تر و عمیق‌تر است.' },
  { id: 'v11', startSec: 27.0, endSec: 29.9, rate: '+0%', text: 'حالا وقتی پیام صوتی خود را پخش می‌کنی،' },
  { id: 'v12', startSec: 29.9, endSec: 32.8, rate: '+0%', text: 'این لایه بم یک‌باره کاملاً حذف می‌شود!' },
  { id: 'v13', startSec: 32.8, endSec: 36.0, rate: '+2%', text: 'مغزت فقط صدای هوایی را می‌شنود و غریبی می‌کند.' },
  { id: 'v14', startSec: 36.0, endSec: 39.2, rate: '+2%', text: 'بقیه از روز اول صدایت را همین‌طور می‌شنیدند!' },
  { id: 'v15', startSec: 39.2, endSec: 44.0, rate: '+0%', text: 'کاملاً طبیعی است؛ فقط مغزت برای اولین بار صدای واقعی تو را از بیرون می‌شنود.' },
];

async function synthesizeGeminiWav(text, voiceName, model, stylePrompt, attempt = 0) {
  const ttsAi = getTtsAi();
  try {
    const response = await ttsAi.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text,
              speechMetadata: {
                style: stylePrompt,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('Gemini TTS returned no audio data for segment.');
    }
    return { buffer: Buffer.from(base64Audio, 'base64'), ext: 'wav' };
  } catch (err) {
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
      return synthesizeGeminiWav(text, voiceName, model, stylePrompt, attempt + 1);
    }
    throw err;
  }
}

async function synthesizeEdgeNeuralMp3(text, edgeVoiceName, rate = '+2%', attempt = 0) {
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(edgeVoiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, { rate, pitch: '+0Hz' });
    const chunks = [];
    for await (const chunk of audioStream) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    if (buffer.length < 256) {
      throw new Error('Edge Neural TTS returned empty audio buffer.');
    }
    return { buffer, ext: 'mp3' };
  } catch (err) {
    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
      return synthesizeEdgeNeuralMp3(text, edgeVoiceName, rate, attempt + 1);
    }
    throw err;
  } finally {
    try {
      tts.close();
    } catch {
      // Ignore close error
    }
  }
}

async function getAudioDurationSec(filePath) {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    filePath,
  ]);
  const val = Number.parseFloat(stdout.trim());
  return Number.isFinite(val) ? val : 0;
}

/**
 * Generates all 15 Persian voiceover beats using Gemini 3.8 TTS (default voice: Nika)
 * with authentic colloquial Tehran Persian prosody, or Edge Neural when explicitly requested.
 */
export async function generateVoiceRecordingV2Narration({
  projectRoot,
  provider = 'gemini',
  model = 'gemini-3.8-flash-tts',
  voiceName = 'Nika',
  edgeVoiceName = 'fa-IR-DilaraNeural',
  stylePrompt = 'Natural, warm, expressive young Iranian science Reels narrator speaking fluent colloquial Tehran Persian with clear articulation and lively documentary pacing',
  segments,
} = {}) {
  const useGemini = provider !== 'edge-neural';
  if (useGemini && !hasUsableGeminiKey()) {
    throw new Error(
      'GEMINI_API_KEY is not configured in Settings > Secrets yet. Attach a Gemini API key to generate natural Persian narration with Gemini TTS (Nika).'
    );
  }

  const activeProvider = useGemini ? 'gemini' : 'edge-neural';
  const activeVoice = useGemini ? voiceName : edgeVoiceName;
  const activeSegments =
    segments || (useGemini ? GEMINI_PERSIAN_SEGMENTS : STANDARD_PERSIAN_SEGMENTS);

  const workDir = path.join(projectRoot, '.cache', 'tts-voice-v2');
  fs.mkdirSync(workDir, { recursive: true });

  const processedClips = [];

  for (let start = 0; start < activeSegments.length; start += 3) {
    const batch = activeSegments.slice(start, start + 3);
    const batchResults = await Promise.all(
      batch.map(async (seg) => {
        const synth = useGemini
          ? await synthesizeGeminiWav(seg.text, voiceName, model, stylePrompt)
          : await synthesizeEdgeNeuralMp3(seg.text, edgeVoiceName, seg.rate || '+2%');

        const rawPath = path.join(workDir, `${seg.id}-raw.${synth.ext}`);
        const trimPath = path.join(workDir, `${seg.id}-trim.wav`);
        const fitPath = path.join(workDir, `${seg.id}-fit.wav`);

        fs.writeFileSync(rawPath, synth.buffer);

        await execFileAsync('ffmpeg', [
          '-y',
          '-i',
          rawPath,
          '-af',
          'aresample=44100,silenceremove=start_periods=1:start_threshold=-56dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-56dB:detection=peak,areverse',
          '-ac',
          '1',
          trimPath,
        ]);

        const trimDur = await getAudioDurationSec(trimPath);
        const slotDur = Math.max(0.8, seg.endSec - seg.startSec - 0.05);
        const tempo = trimDur > slotDur ? Math.min(1.14, Math.max(1.0, trimDur / slotDur)) : 1.0;

        if (tempo > 1.01) {
          await execFileAsync('ffmpeg', [
            '-y',
            '-i',
            trimPath,
            '-af',
            `atempo=${tempo.toFixed(3)}`,
            fitPath,
          ]);
        } else {
          fs.copyFileSync(trimPath, fitPath);
        }

        const finalDur = await getAudioDurationSec(fitPath);
        return {
          id: seg.id,
          startSec: seg.startSec,
          endSec: seg.endSec,
          trimDur: Number(trimDur.toFixed(2)),
          finalDur: Number(finalDur.toFixed(2)),
          tempo: Number(tempo.toFixed(2)),
          filePath: fitPath,
        };
      })
    );
    processedClips.push(...batchResults);
  }

  processedClips.sort((a, b) => a.startSec - b.startSec);

  const outputMp3 = path.join(
    projectRoot,
    'src',
    'reels',
    'reel-voice-recording-v2',
    'voiceover.mp3'
  );

  const ffmpegArgs = ['-y', '-f', 'lavfi', '-t', '45.0', '-i', 'anullsrc=r=44100:cl=mono'];
  for (const clip of processedClips) {
    ffmpegArgs.push('-i', clip.filePath);
  }

  const filterParts = [];
  const mixInputs = ['[0:a]'];
  for (let i = 0; i < processedClips.length; i++) {
    const delayMs = Math.round(processedClips[i].startSec * 1000);
    const inputIdx = i + 1;
    filterParts.push(
      `[${inputIdx}:a]aresample=44100,adelay=${delayMs}|${delayMs},apad=whole_dur=45.0[a${inputIdx}]`
    );
    mixInputs.push(`[a${inputIdx}]`);
  }

  filterParts.push(
    `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=first:normalize=0,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11[out]`
  );

  ffmpegArgs.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[out]',
    '-t',
    '45.0',
    '-c:a',
    'libmp3lame',
    '-b:a',
    '192k',
    outputMp3
  );

  await execFileAsync('ffmpeg', ffmpegArgs);

  const outputDuration = await getAudioDurationSec(outputMp3);
  const sizeBytes = fs.statSync(outputMp3).size;

  fs.rmSync(workDir, { recursive: true, force: true });

  return {
    ok: true,
    provider: activeProvider,
    model: useGemini ? model : 'msedge-tts',
    voiceName: activeVoice,
    outputPath: 'src/reels/reel-voice-recording-v2/voiceover.mp3',
    durationSec: Number(outputDuration.toFixed(2)),
    sizeKb: Number((sizeBytes / 1024).toFixed(1)),
    beats: processedClips.map(({ id, startSec, endSec, trimDur, finalDur, tempo }) => ({
      id,
      startSec,
      endSec,
      trimDur,
      finalDur,
      tempo,
    })),
  };
}
