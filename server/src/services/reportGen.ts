import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { config, mock } from '../config.js';

/** Shape the LLM must return (constrained decoding via JSON schema). */
const LlmReportSchema = z.strictObject({
  overall_score: z.number(),
  scores: z.strictObject({ approach: z.number(), edge_cases: z.number(), complexity: z.number(), clarity: z.number() }),
  strengths: z.array(z.string()),
  gaps: z.array(z.strictObject({ topic: z.string(), what_was_missed: z.string(), suggestion: z.string() })),
  follow_up_problems: z.array(z.strictObject({ title: z.string(), why: z.string() })),
  confidence_note: z.string(),
});

const score = z.number().int().min(0).max(100);
/** Final validated report stored in the DB. */
export const ReportSchema = LlmReportSchema.extend({
  overall_score: score,
  scores: z.strictObject({ approach: score, edge_cases: score, complexity: score, clarity: score }),
  follow_up_problems: LlmReportSchema.shape.follow_up_problems.length(2),
});
export type ReportJson = z.infer<typeof ReportSchema>;

export const SYSTEM_PROMPT = `You evaluate a "teach-back": a learner explained a data-structures/algorithms problem aloud to peers. You receive the transcript of the learner's explanation.

Rules:
- Judge ONLY what is actually said in the transcript. Never invent steps, code, claims or intentions that are not there. If something is not said, it is missing; do not assume the learner knows it.
- Ground every strength and gap in the transcript. Be specific (e.g. "said space is O(1) but recursion stack is O(m*n) in the worst case"), not generic.
- Scores are integers 0-100:
  - approach: is the algorithm correct and is the reasoning for choosing it explained?
  - edge_cases: empty input, bounds, duplicates, overflow, degenerate shapes, etc. that were actually discussed.
  - complexity: time and space stated AND justified correctly.
  - clarity: structure, pacing, examples/dry runs; could a peer follow and re-implement it?
  - overall_score: holistic, roughly 35% approach, 20% edge_cases, 20% complexity, 25% clarity.
- strengths: 2-4 items. If the transcript is too short or off-topic, give fewer and say so instead of padding.
- gaps: up to 5 items, most important first, each with topic, what_was_missed and an actionable suggestion.
- follow_up_problems: exactly 2 real, well-known problems (LeetCode/Codeforces titles) that target the biggest gaps, each with why.
- confidence_note: 1-2 sentences on how reliable this assessment is (transcript length, audio/transcription quality, ambiguity). It must end with: "This is a suggestion, not a final judgment."`;

export interface ReportInput {
  transcript: string;
  problemTitle: string;
  problemUrl: string;
}

export interface ReportGenerator {
  generate(input: ReportInput, opts?: { variant?: number }): Promise<{ report: ReportJson; model: string }>;
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Clamps scores so a slightly-off model output still validates; other violations throw. */
export function validateReport(raw: unknown): ReportJson {
  const r = LlmReportSchema.parse(raw);
  return ReportSchema.parse({
    ...r,
    overall_score: clamp(r.overall_score),
    scores: Object.fromEntries(Object.entries(r.scores).map(([k, v]) => [k, clamp(v)])),
    follow_up_problems: r.follow_up_problems.slice(0, 2),
  });
}

const anthropicGenerator: ReportGenerator = {
  async generate({ transcript, problemTitle, problemUrl }) {
    const client = new Anthropic({ apiKey: config.anthropicKey });
    const { $schema: _ignored, ...schema } = z.toJSONSchema(LlmReportSchema) as Record<string, unknown>;
    const params = {
      model: config.anthropicModel,
      max_tokens: 16000,
      system: SYSTEM_PROMPT,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
      messages: [
        {
          role: 'user',
          content: `Problem: ${problemTitle} (${problemUrl})\n\n<transcript>\n${transcript}\n</transcript>`,
        },
      ],
      ...(config.anthropicFallbacks ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
    } as unknown as Anthropic.Beta.MessageCreateParamsNonStreaming;

    const res = await client.beta.messages.create(params);
    if (res.stop_reason === 'refusal') throw new Error('The model declined to evaluate this transcript');
    if (res.stop_reason === 'max_tokens') throw new Error('Report generation was truncated');
    const text = res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
    return { report: validateReport(JSON.parse(text)), model: res.model };
  },
};

export const MOCK_VARIANTS: ReportJson[] = [
  {
    overall_score: 74,
    scores: { approach: 86, edge_cases: 52, complexity: 64, clarity: 84 },
    strengths: [
      'Reframed the grid as a connected-components problem before writing any steps, which motivated DFS clearly.',
      'Explained the in-place "sink the island" trick and why it removes the need for a visited array.',
      'Ran a concrete 2x3 dry run that showed exactly when the counter increments.',
    ],
    gaps: [
      { topic: 'Space complexity', what_was_missed: 'Claimed O(1) space, but recursive DFS uses O(m·n) stack in the worst case (an all-land grid).', suggestion: 'State the recursion depth bound, and mention BFS or an explicit stack to avoid stack overflow on large grids.' },
      { topic: 'Edge cases', what_was_missed: 'Did not mention an empty grid, a single row/column, or a grid with no land.', suggestion: 'Before coding, list 3 degenerate inputs and say what your loop returns for each.' },
      { topic: 'Input mutation', what_was_missed: 'Overwrote the input grid without noting this may be unacceptable to the caller.', suggestion: 'Say when mutating input is fine and offer a visited set as the alternative.' },
    ],
    follow_up_problems: [
      { title: 'Max Area of Island (LeetCode 695)', why: 'Same traversal, but forces you to return a value from DFS and reason about recursion depth.' },
      { title: 'Number of Distinct Islands (LeetCode 694)', why: 'Builds on component counting and tests whether you can encode shape, not just count.' },
    ],
    confidence_note: 'Transcript is clear and covers the full explanation, so confidence is fairly high; no code was read aloud, so implementation details were not assessed. This is a suggestion, not a final judgment.',
  },
  {
    overall_score: 61,
    scores: { approach: 72, edge_cases: 40, complexity: 58, clarity: 70 },
    strengths: [
      'Identified the problem as graph traversal early and named the 4-directional neighbours.',
      'Walked through a small example out loud.',
    ],
    gaps: [
      { topic: 'Why DFS over BFS', what_was_missed: 'Chose DFS without comparing it to BFS or Union-Find.', suggestion: 'Spend one sentence on alternatives and the trade-off you are making.' },
      { topic: 'Complexity justification', what_was_missed: 'Stated O(m·n) time but not why each cell is processed a constant number of times.', suggestion: 'Tie the bound to "each cell is sunk once and checked at most 4 times".' },
      { topic: 'Edge cases', what_was_missed: 'No boundary or empty-input discussion.', suggestion: 'Explicitly cover empty grid and single-cell grids.' },
    ],
    follow_up_problems: [
      { title: 'Rotting Oranges (LeetCode 994)', why: 'Multi-source BFS on a grid: practise the BFS variant you skipped.' },
      { title: 'Number of Provinces (LeetCode 547)', why: 'Connected components with Union-Find, to compare against DFS.' },
    ],
    confidence_note: 'Moderate confidence: the explanation was short in places and some steps were implied rather than said. This is a suggestion, not a final judgment.',
  },
  {
    overall_score: 83,
    scores: { approach: 90, edge_cases: 74, complexity: 82, clarity: 85 },
    strengths: [
      'Clean problem restatement with constraints before jumping to a solution.',
      'Justified the time bound by counting visits per cell.',
      'Handled boundaries explicitly in the recursive base case.',
    ],
    gaps: [
      { topic: 'Recursion depth', what_was_missed: 'Did not discuss stack-overflow risk for large inputs.', suggestion: 'Mention an iterative version and when you would switch to it.' },
      { topic: 'Testing', what_was_missed: 'Only one example; no adversarial case such as a spiral island.', suggestion: 'Add one worst-case example to your dry run.' },
    ],
    follow_up_problems: [
      { title: 'Surrounded Regions (LeetCode 130)', why: 'Border-first traversal pushes your boundary reasoning further.' },
      { title: 'Making A Large Island (LeetCode 827)', why: 'Component labelling plus a second pass: a good step up in difficulty.' },
    ],
    confidence_note: 'High confidence: the transcript is complete and coherent. This is a suggestion, not a final judgment.',
  },
];

export const MOCK_COIN_CHANGE: ReportJson = {
  overall_score: 68,
  scores: { approach: 82, edge_cases: 45, complexity: 78, clarity: 62 },
  strengths: [
    'Used a concrete counter-example (coins 1,3,4 for amount 6) to show why greedy fails before choosing DP.',
    'Defined the state dp[i] precisely and gave the correct transition and base case.',
    'Stated O(amount � coins) time and O(amount) space correctly.',
  ],
  gaps: [
    { topic: 'Edge cases', what_was_missed: 'Did not discuss amount = 0, or coins larger than the amount.', suggestion: 'Walk through amount = 0 and a case where no coin fits, and say what dp returns.' },
    { topic: 'Dry run', what_was_missed: 'No step-by-step table was filled in, so peers could not verify the transition.', suggestion: 'Fill dp[0..6] for the 1,3,4 example out loud.' },
    { topic: 'Loop order', what_was_missed: 'Did not explain why iterating amounts in the outer loop is valid here (unlike counting combinations).', suggestion: 'Contrast with Coin Change II, where loop order changes the answer.' },
  ],
  follow_up_problems: [
    { title: 'Coin Change II (LeetCode 518)', why: 'Same coins, but counting combinations makes the loop-order question unavoidable.' },
    { title: 'Perfect Squares (LeetCode 279)', why: 'Identical min-coins structure with implicit coins: good transfer practice.' },
  ],
  confidence_note: 'Moderate confidence: the explanation is short and ends quickly, so some reasoning may have been left unsaid. This is a suggestion, not a final judgment.',
};

const mockGenerator: ReportGenerator = {
  async generate(_input, opts) {
    await new Promise((r) => setTimeout(r, 2000));
    const v = MOCK_VARIANTS[(opts?.variant ?? 0) % MOCK_VARIANTS.length];
    return { report: validateReport(structuredClone(v)), model: 'mock-report-v1' };
  },
};

export const reportGenerator: ReportGenerator = mock.llm ? mockGenerator : anthropicGenerator;
