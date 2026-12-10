export const SCALE_CENTER = 30;
export const SCALE_SPREAD = 12.5;
export const ATLAS_Z = 1.96;
export const FRONTIER_TASKS = 132;
export const FRONTIER_SWE_TASKS = 34;
export const VERSION = "2.1";

// Reference statistics frozen from the 14 models scored before grok-4.7 was added.
// Scores are measured against these, so adding a model does not move existing ones.
export const BENCHMARK_STATS = {
	atlas: { mean: 65.42214285714284, std: 8.251076274879392 },
	frontierCode: { mean: 39.3, std: 8.913013978549467 },
	frontierSwe: { mean: 54.03333333333333, std: 12.055611879028694 },
	vibe: { mean: 74.82428571428571, std: 6.231856767891107 },
} as const;
export const INDEX_STATS = { mean: -0.11009070651774865, std: 0.9223731465872221 } as const;
export const TOKENS_LOG_MEANS = { frontierCode: 11.613324694742316, vibe: 17.036061382994372 } as const;
export const COST_LOG_MEANS = { frontierCode: 1.2476673790888495, frontierSwe: 4.358367195150827, vibe: 1.477986140970545 } as const;
