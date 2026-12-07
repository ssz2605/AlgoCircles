import path from 'node:path';
import { config } from '../config.js';
import { Report } from '../models/Report.js';
import { Session } from '../models/Session.js';
import { transcriber, type Transcript } from './transcribe.js';
import { reportGenerator } from './reportGen.js';

/** audio -> transcript -> LLM report. Runs in-process; status is persisted at each stage for UI polling. */
export async function runPipeline(reportId: string) {
  const report = await Report.findById(reportId);
  if (!report) return;
  const session = await Session.findById(report.session);
  if (!session) return;
  const data = session.toObject() as { audioUrl?: string; transcript?: { text?: string }; problemTitle: string; problemUrl: string };
  try {
    report.set({ status: 'processing', stage: 'transcribing', error: undefined });
    await report.save();
    const audioPath = data.audioUrl ? path.join(config.uploadDir, path.basename(data.audioUrl)) : null;
    const transcript = data.transcript?.text ? (data.transcript as Transcript) : await transcriber.transcribe(audioPath);
    session.set({ transcript });
    await session.save();

    report.set({ stage: 'analyzing' });
    await report.save();
    const { report: json, model } = await reportGenerator.generate(
      { transcript: transcript.text, problemTitle: data.problemTitle, problemUrl: data.problemUrl },
      { variant: parseInt(String(session._id).slice(-2), 16) },
    );
    report.set({ ...json, model, status: 'ready', stage: 'done' });
    await report.save();
  } catch (err) {
    console.error('[pipeline]', err);
    report.set({ status: 'failed', error: err instanceof Error ? err.message : 'Report generation failed' });
    await report.save();
  }
}

/** Re-run reports left unfinished by a restart. */
export async function resumeStuckReports() {
  const stuck = await Report.find({ status: { $in: ['pending', 'processing'] } }).select('_id');
  stuck.forEach((r) => void runPipeline(String(r._id)));
}
