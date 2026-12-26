export type Vendor = "alibaba" | "amazon" | "anthropic" | "deepseek" | "google" | "meta" | "minimax" | "moonshot" | "openai" | "spacexsi" | "thinkingmachines" | "zai";

export type ModelData = {
	readonly vendor: Vendor;
	readonly benchmarks: {
		readonly atlas: { readonly score: number | null; readonly margin: number | null; readonly tokens: number | null; readonly cost: number | null };
		readonly cursorBench: { readonly score: number | null; readonly tokens: number | null; readonly cost: number | null };
		readonly frontier3d: { readonly score: number | null; readonly margin: number | null; readonly tokens: number | null; readonly cost: number | null };
		readonly frontierCode: { readonly score: number | null; readonly tokens: number | null; readonly cost: number | null };
		readonly frontierSwe: { readonly score: number | null; readonly margin: number | null; readonly tokens: number | null; readonly cost: number | null };
		readonly programBench: { readonly score: number | null; readonly margin: number | null; readonly tokens: number | null; readonly cost: number | null };
		readonly vibe: { readonly score: number | null; readonly margin: number | null; readonly tokens: number | null; readonly cost: number | null };
	};
};

export const models: Readonly<Record<string, ModelData>> = {
	"opus-5.6": {
		vendor: "anthropic",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: 63.9, tokens: 281635, cost: 15.62 },
			frontier3d: { score: 1660, margin: 110, tokens: null, cost: 112.29 },
			frontierCode: { score: 57.6, tokens: 60500, cost: 3.12 },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: 22, margin: 2.94, tokens: 80410000, cost: 31.83 },
			vibe: { score: 80.47, margin: 3.67, tokens: 4230000, cost: 5.53 },
		},
	},
	"sonnet-5.6": {
		vendor: "anthropic",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: 58.9, tokens: 206904, cost: 6.24 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: 52.1, tokens: 67000, cost: 1.61 },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: 17, margin: 2.66, tokens: 142960000, cost: 22.27 },
			vibe: { score: 83.29, margin: 2.8, tokens: 9830000, cost: 4.17 },
		},
	},
	"fable-5.2": {
		vendor: "anthropic",
		benchmarks: {
			atlas: { score: 80.55, margin: 4.8, tokens: null, cost: 4382.6 },
			cursorBench: { score: 61.3, tokens: 541003, cost: 48.11 },
			frontier3d: { score: 1490, margin: 135.5, tokens: null, cost: 230.48 },
			frontierCode: { score: 50.2, tokens: 156000, cost: 17.73 },
			frontierSwe: { score: 69.9, margin: 8.6, tokens: null, cost: 168.78 },
			programBench: { score: 19, margin: 2.78, tokens: 86780000, cost: 46.82 },
			vibe: { score: 83.52, margin: 3.25, tokens: 34710000, cost: 22.13 },
		},
	},
	"neon-4": {
		vendor: "google",
		benchmarks: {
			atlas: { score: 72.01, margin: 5.45, tokens: null, cost: 991.4 },
			cursorBench: { score: 65.4, tokens: 136273, cost: 10.67 },
			frontier3d: { score: 1154, margin: 65.5, tokens: null, cost: 5.11 },
			frontierCode: { score: 46.2, tokens: 85600, cost: 4.38 },
			frontierSwe: { score: 62.4, margin: 8.4, tokens: null, cost: 96.13 },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 80.23, margin: 3.25, tokens: 18460000, cost: 6.76 },
		},
	},
	"carbon-4": {
		vendor: "google",
		benchmarks: {
			atlas: { score: 71.45, margin: 5.46, tokens: null, cost: 949.11 },
			cursorBench: { score: 61.5, tokens: 114518, cost: 8.52 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: 42.6, tokens: 127600, cost: 5.06 },
			frontierSwe: { score: 61.2, margin: 5.3, tokens: null, cost: 61.93 },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 75.77, margin: 3.6, tokens: 16860000, cost: 8.25 },
		},
	},
	"helium": {
		vendor: "google",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: 57.4, tokens: 78188, cost: 2.01 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: 37, tokens: 60600, cost: 1.24 },
			frontierSwe: { score: 55.2, margin: 8.6, tokens: null, cost: 44.15 },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 74.88, margin: 3.9, tokens: 6760000, cost: 2.1 },
		},
	},
	"sol-6.2": {
		vendor: "openai",
		benchmarks: {
			atlas: { score: 60.48, margin: 5.9, tokens: null, cost: 194.83 },
			cursorBench: { score: 57.3, tokens: 37923, cost: 1.67 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: 43.8, tokens: 38100, cost: 1.29 },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 79.48, margin: 3.66, tokens: 13910000, cost: 3.23 },
		},
	},
	"astra-6.3": {
		vendor: "openai",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: 67.7, tokens: 57249, cost: 11.36 },
			frontier3d: { score: 1531, margin: 185, tokens: null, cost: 12.63 },
			frontierCode: { score: 44.1, tokens: 37700, cost: 4.56 },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: 18.5, margin: 2.75, tokens: 36030000, cost: 32.78 },
			vibe: { score: 85.22, margin: 2.62, tokens: 21690000, cost: 16.01 },
		},
	},
	"terra-6.1": {
		vendor: "openai",
		benchmarks: {
			atlas: { score: 57.69, margin: 5.94, tokens: null, cost: 176.16 },
			cursorBench: { score: 54.6, tokens: 61488, cost: 1.56 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 75.52, margin: 4.11, tokens: 49210000, cost: 6 },
		},
	},
	"haiku-5.5": {
		vendor: "anthropic",
		benchmarks: {
			atlas: { score: 59.43, margin: 5.92, tokens: null, cost: 219.18 },
			cursorBench: { score: 48.4, tokens: 344890, cost: 1.14 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: 28.9, tokens: 205100, cost: 0.37 },
			frontierSwe: { score: 43.8, margin: 9.1, tokens: null, cost: 20.55 },
			programBench: { score: 2.5, margin: 1.11, tokens: null, cost: 6.83 },
			vibe: { score: 76.59, margin: 3.44, tokens: 92490000, cost: 6.07 },
		},
	},
	"ergo-1.0": {
		vendor: "amazon",
		benchmarks: {
			atlas: { score: 64.51, margin: 5.78, tokens: null, cost: 338.36 },
			cursorBench: { score: 46.6, tokens: 102180, cost: 1.57 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: 31.5, margin: null, tokens: null, cost: null },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 68.51, margin: 4.25, tokens: 42130000, cost: 2.44 },
		},
	},
	"wonder-1.0": {
		vendor: "meta",
		benchmarks: {
			atlas: { score: 64.83, margin: 5.77, tokens: null, cost: 658.67 },
			cursorBench: { score: null, tokens: null, cost: null },
			frontier3d: { score: 685, margin: 111.5, tokens: null, cost: 2.51 },
			frontierCode: { score: 25.3, tokens: 38700, cost: 3.79 },
			frontierSwe: { score: 40.2, margin: 10.2, tokens: null, cost: 99.65 },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 67.09, margin: 4.1, tokens: 2930000, cost: 1.8 },
		},
	},
	"4.7": {
		vendor: "spacexsi",
		benchmarks: {
			atlas: { score: 62.13, margin: 5.79, tokens: null, cost: 641.97 },
			cursorBench: { score: 48.6, tokens: 90268, cost: 10.19 },
			frontier3d: { score: 580, margin: 161, tokens: null, cost: 17.55 },
			frontierCode: { score: 28.9, tokens: 110800, cost: 14.36 },
			frontierSwe: { score: 29.5, margin: 12.6, tokens: null, cost: 318.77 },
			programBench: { score: 0.5, margin: 0.5, tokens: 20290000, cost: 46.49 },
			vibe: { score: 69.07, margin: 4.61, tokens: 15500000, cost: 15.83 },
		},
	},
	"wonder-full-1.0": {
		vendor: "meta",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: null, tokens: null, cost: null },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: 0.5, margin: 0.5, tokens: null, cost: 28.65 },
			vibe: { score: 68.64, margin: 3.76, tokens: 4500000, cost: 2.29 },
		},
	},
	"ember-1.1": {
		vendor: "meta",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: 47.1, tokens: 54930, cost: 0.06 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 70.94, margin: 4.28, tokens: 7950000, cost: 0.05 },
		},
	},
	"luna-6": {
		vendor: "openai",
		benchmarks: {
			atlas: { score: 50.8, margin: 6.02, tokens: null, cost: 17.27 },
			cursorBench: { score: 32.8, tokens: 71153, cost: 0.15 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: 22.7, tokens: 79700, cost: 0.17 },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: 0.5, margin: 0.5, tokens: 7000000, cost: 0.18 },
			vibe: { score: 65.31, margin: 4.63, tokens: 63910000, cost: 1.35 },
		},
	},
	"small-2": {
		vendor: "thinkingmachines",
		benchmarks: {
			atlas: { score: 61.89, margin: 5.83, tokens: null, cost: 130.95 },
			cursorBench: { score: null, tokens: null, cost: null },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: 22.6, tokens: 95400, cost: 0.58 },
			frontierSwe: { score: 25.1, margin: 12, tokens: null, cost: 11.84 },
			programBench: { score: 0.5, margin: 0.5, tokens: 254520000, cost: 8.46 },
			vibe: { score: 66.83, margin: 4.14, tokens: 51080000, cost: 1.9 },
		},
	},
	"k3.1-pro": {
		vendor: "moonshot",
		benchmarks: {
			atlas: { score: 61.11, margin: 5.88, tokens: null, cost: 370.68 },
			cursorBench: { score: null, tokens: null, cost: null },
			frontier3d: { score: 889, margin: 108.5, tokens: null, cost: 2.93 },
			frontierCode: { score: 19.9, tokens: 37200, cost: 3.03 },
			frontierSwe: { score: 29.3, margin: null, tokens: null, cost: null },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 71.46, margin: 4.31, tokens: 28140000, cost: 7.49 },
		},
	},
	"m4": {
		vendor: "minimax",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: null, tokens: null, cost: null },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: 38.8, margin: null, tokens: null, cost: null },
			programBench: { score: 1.5, margin: 0.86, tokens: 47520000, cost: 4.03 },
			vibe: { score: 76.43, margin: 4, tokens: 47870000, cost: 3.22 },
		},
	},
	"v4.1-flash-1214": {
		vendor: "deepseek",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: null, tokens: null, cost: null },
			frontier3d: { score: 1038, margin: 97, tokens: null, cost: 0.37 },
			frontierCode: { score: 30, tokens: 87000, cost: 0.56 },
			frontierSwe: { score: 39.7, margin: null, tokens: null, cost: null },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 72.93, margin: 4.08, tokens: 40510000, cost: 0.56 },
		},
	},
	"hydrogen-4": {
		vendor: "google",
		benchmarks: {
			atlas: { score: 71.98, margin: 5.44, tokens: null, cost: 761.76 },
			cursorBench: { score: 61.4, tokens: 205981, cost: 8.09 },
			frontier3d: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: 38.9, tokens: 153700, cost: 4.95 },
			frontierSwe: { score: 53.1, margin: 8, tokens: null, cost: 61.79 },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 76.16, margin: 3.76, tokens: 17300000, cost: 4.55 },
		},
	},
	"qwen-4-max": {
		vendor: "alibaba",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: null, tokens: null, cost: null },
			frontier3d: { score: 883, margin: 117.5, tokens: null, cost: 2.91 },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 74.05, margin: 3.86, tokens: 31210000, cost: 41.4 },
		},
	},
	"glm-5.4": {
		vendor: "zai",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			cursorBench: { score: null, tokens: null, cost: null },
			frontier3d: { score: 539, margin: 186.5, tokens: null, cost: 3.72 },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			programBench: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 64.11, margin: 4.58, tokens: 43840000, cost: 7.3 },
		},
	},
};
