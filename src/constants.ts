export const SCALE_CENTER = 30;
export const SCALE_SPREAD = 12.5;
export const ATLAS_Z = 1.96;
export const FRONTIER_TASKS = 132;
export const FRONTIER_SWE_TASKS = 34;
export const VERSION = "2.7";

export const BENCHMARK_STATS = {
	atlas: { mean: 64.5276923076923, std: 7.43281203008365 },
	cursorBench: { mean: 55.526666666666664, std: 8.959722217916259 },
	frontier3d: { mean: 1044.9, std: 384.29375482825634 },
	frontierCode: { mean: 36.925000000000004, std: 11.35822939546477 },
	frontierSwe: { mean: 44.5923076923077, std: 13.891638965078767 },
	programBench: { mean: 8.25, std: 8.97287579318916 },
	vibe: { mean: 74.19565217391305, std: 5.929899790990649 },
} as const;
export const INDEX_STATS = { mean: -0.10621767386759293, std: 0.8871290207781247 } as const;
export const TOKENS_LOG_MEANS = { cursorBench: 11.684690655679619, frontierCode: 11.268416444579229, programBench: 17.784760547820955, vibe: 16.826938422353752 } as const;
export const COST_LOG_MEANS = { atlas: 5.925160415129868, cursorBench: 1.1554817420092642, frontier3d: 2.0576486844147865, frontierCode: 0.7743015451846477, frontierSwe: 4.176901685726618, programBench: 2.4829811231872467, vibe: 1.3645612566781489 } as const;
