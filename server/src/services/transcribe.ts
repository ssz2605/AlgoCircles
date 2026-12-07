import fs from 'node:fs';
import OpenAI from 'openai';
import { config, mock } from '../config.js';
import { SAMPLE_SEGMENTS, SAMPLE_TRANSCRIPT } from './sampleTranscript.js';

export interface Transcript {
  text: string;
  segments: { start: number; end: number; text: string }[];
}

export interface Transcriber {
  transcribe(audioPath: string | null): Promise<Transcript>;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const mockTranscriber: Transcriber = {
  async transcribe() {
    await sleep(1500);
    return { text: SAMPLE_TRANSCRIPT, segments: SAMPLE_SEGMENTS };
  },
};

const whisperTranscriber: Transcriber = {
  async transcribe(audioPath) {
    if (!audioPath || !fs.existsSync(audioPath)) throw new Error('No audio file to transcribe');
    const client = new OpenAI({ apiKey: config.openaiKey });
    const res = await client.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
      model: 'whisper-1',
      response_format: 'verbose_json',
    });
    const segments = (res.segments ?? []).map((s) => ({ start: s.start, end: s.end, text: s.text.trim() }));
    return { text: res.text, segments };
  },
};

export const transcriber: Transcriber = mock.whisper ? mockTranscriber : whisperTranscriber;
