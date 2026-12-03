// The steps a research run reports, in order. Shared by the pipeline (server) and the progress view
// (client), so the labels cannot drift apart. Safe to import in client code.
export const PROGRESS_STEPS = [
  "Reading your website",
  "Understanding your business",
  "Writing buyer questions",
  "Asking Gemini your buyers’ questions",
  "Finding competitors and sources",
  "Building your report",
] as const;

export type ProgressStep = (typeof PROGRESS_STEPS)[number];
export const ASKING_STEP: ProgressStep = PROGRESS_STEPS[3];
