export type Vendor = "amazon" | "anthropic" | "google" | "meta" | "openai" | "spacexsi";

export type ModelData = {
	readonly vendor: Vendor;
	readonly benchmarks: {
		readonly atlas: { readonly score: number | null; readonly margin: number | null; readonly tokens: number | null; readonly cost: number | null };
		readonly frontierCode: { readonly score: number | null; readonly tokens: number | null; readonly cost: number | null };
		readonly frontierSwe: { readonly score: number | null; readonly margin: number | null; readonly tokens: number | null; readonly cost: number | null };
		readonly vibe: { readonly score: number | null; readonly margin: number | null; readonly tokens: number | null; readonly cost: number | null };
	};
};

export const models: Readonly<Record<string, ModelData>> = {
	"fable-5.2": {
		vendor: "anthropic",
		benchmarks: {
			atlas: { score: 80.55, margin: 4.8, tokens: null, cost: null },
			frontierCode: { score: 50.2, tokens: 156000, cost: 17.73 },
			frontierSwe: { score: 69.9, margin: 8.6, tokens: null, cost: 168.78 },
			vibe: { score: 83.52, margin: 3.25, tokens: 34710000, cost: 22.13 },
		},
	},
	"opus-5.5": {
		vendor: "anthropic",
		benchmarks: {
			atlas: { score: 77.45, margin: 5.05, tokens: null, cost: null },
			frontierCode: { score: 47.3, tokens: 201900, cost: 12.82 },
			frontierSwe: { score: 62.3, margin: 9.8, tokens: null, cost: 98.87 },
			vibe: { score: 78.49, margin: 3.33, tokens: 112330000, cost: 35.77 },
		},
	},
	"neon-4": {
		vendor: "google",
		benchmarks: {
			atlas: { score: 72.01, margin: 5.45, tokens: null, cost: null },
			frontierCode: { score: 46.2, tokens: 85600, cost: 4.38 },
			frontierSwe: { score: 62.4, margin: 8.4, tokens: null, cost: 96.13 },
			vibe: { score: 80.23, margin: 3.25, tokens: 18460000, cost: 6.76 },
		},
	},
	"sonnet-5.5": {
		vendor: "anthropic",
		benchmarks: {
			atlas: { score: 68.28, margin: 5.64, tokens: null, cost: null },
			frontierCode: { score: 42.2, tokens: 514700, cost: 19.94 },
			frontierSwe: { score: 61.9, margin: 10.4, tokens: null, cost: 110.45 },
			vibe: { score: 80.88, margin: 3.27, tokens: 116970000, cost: 19.73 },
		},
	},
	"carbon-4": {
		vendor: "google",
		benchmarks: {
			atlas: { score: 71.45, margin: 5.46, tokens: null, cost: null },
			frontierCode: { score: 42.6, tokens: 127600, cost: 5.06 },
			frontierSwe: { score: 61.2, margin: 5.3, tokens: null, cost: 61.93 },
			vibe: { score: 75.77, margin: 3.6, tokens: 16860000, cost: 8.25 },
		},
	},
	"hydrogen-4": {
		vendor: "google",
		benchmarks: {
			atlas: { score: 71.98, margin: 5.44, tokens: null, cost: null },
			frontierCode: { score: 38.9, tokens: 153700, cost: 4.95 },
			frontierSwe: { score: 53.1, margin: 8, tokens: null, cost: 61.79 },
			vibe: { score: 76.16, margin: 3.76, tokens: 17300000, cost: 4.55 },
		},
	},
	"sol-6.2": {
		vendor: "openai",
		benchmarks: {
			atlas: { score: 60.48, margin: 5.9, tokens: null, cost: null },
			frontierCode: { score: 43.8, tokens: 38100, cost: 1.29 },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 79.48, margin: 3.66, tokens: 13910000, cost: 3.23 },
		},
	},
	"astra-6.3": {
		vendor: "openai",
		benchmarks: {
			atlas: { score: null, margin: null, tokens: null, cost: null },
			frontierCode: { score: 44.1, tokens: 37700, cost: 4.56 },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 85.22, margin: 2.62, tokens: 21690000, cost: 16.01 },
		},
	},
	"astra-6.2": {
		vendor: "openai",
		benchmarks: {
			atlas: { score: 60.46, margin: 5.88, tokens: null, cost: null },
			frontierCode: { score: 44.2, tokens: 46000, cost: 5.97 },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 78.57, margin: 3.47, tokens: 7110000, cost: 7.92 },
		},
	},
	"terra-6.1": {
		vendor: "openai",
		benchmarks: {
			atlas: { score: 57.69, margin: 5.94, tokens: null, cost: null },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 75.52, margin: 4.11, tokens: 49210000, cost: 6 },
		},
	},
	"haiku-5.5": {
		vendor: "anthropic",
		benchmarks: {
			atlas: { score: 59.43, margin: 5.92, tokens: null, cost: null },
			frontierCode: { score: 28.9, tokens: 205100, cost: 0.37 },
			frontierSwe: { score: 43.8, margin: 9.1, tokens: null, cost: 20.55 },
			vibe: { score: 76.59, margin: 3.44, tokens: 92490000, cost: 6.07 },
		},
	},
	"ergo-1.0": {
		vendor: "amazon",
		benchmarks: {
			atlas: { score: 64.51, margin: 5.78, tokens: null, cost: null },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: 31.5, margin: null, tokens: null, cost: null },
			vibe: { score: 65.97, margin: 4.29, tokens: 34120000, cost: 2.16 },
		},
	},
	"wonder-1.0": {
		vendor: "meta",
		benchmarks: {
			atlas: { score: 64.83, margin: 5.77, tokens: null, cost: null },
			frontierCode: { score: 25.3, tokens: 38700, cost: 3.79 },
			frontierSwe: { score: 40.2, margin: 10.2, tokens: null, cost: 99.65 },
			vibe: { score: 67.09, margin: 4.1, tokens: 2930000, cost: 1.8 },
		},
	},
	"grok-4.7": {
		vendor: "spacexsi",
		benchmarks: {
			atlas: { score: 62.13, margin: 5.79, tokens: null, cost: null },
			frontierCode: { score: 28.9, tokens: 110800, cost: 14.36 },
			frontierSwe: { score: 29.5, margin: 12.6, tokens: null, cost: 318.77 },
			vibe: { score: 69.07, margin: 4.61, tokens: 15500000, cost: 15.83 },
		},
	},
	"ember-1.0": {
		vendor: "meta",
		benchmarks: {
			atlas: { score: 55.99, margin: 5.98, tokens: null, cost: null },
			frontierCode: { score: null, tokens: null, cost: null },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 63.96, margin: 4.16, tokens: 5400000, cost: 0.05 },
		},
	},
	"luna-6": {
		vendor: "openai",
		benchmarks: {
			atlas: { score: 50.8, margin: 6.02, tokens: null, cost: null },
			frontierCode: { score: 22.7, tokens: 79700, cost: 0.17 },
			frontierSwe: { score: null, margin: null, tokens: null, cost: null },
			vibe: { score: 65.31, margin: 4.63, tokens: 63910000, cost: 1.35 },
		},
	},
};
