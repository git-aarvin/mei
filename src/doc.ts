import { SCALE_CENTER, SCALE_SPREAD, VERSION } from "./constants.ts";
import { models, type Vendor } from "./data.ts";
import { cost, costTotal } from "./costs.ts";
import { result, total } from "./index.ts";
import { usage, usageTotal } from "./tokens.ts";

type Row = {
	readonly model: string;
	readonly vendor: Vendor;
	readonly index: number;
	readonly error: number;
	readonly scored: number;
	readonly tokens: number;
	readonly cost: number;
	readonly uncertain: boolean;
	readonly atlas: number | null;
	readonly cursorBench: number | null;
	readonly frontier3d: number | null;
	readonly frontierCode: number | null;
	readonly frontierSwe: number | null;
	readonly programBench: number | null;
	readonly vibe: number | null;
};

const times = "\u00d7";
const plusMinus = "\u00b1";
const dash = "\u2013";
const vendorNames: Readonly<Record<Vendor, string>> = {
	alibaba: "Alibaba",
	amazon: "Amazon",
	anthropic: "Anthropic",
	deepseek: "DeepSeek",
	google: "Google",
	meta: "Meta",
	minimax: "MiniMax",
	moonshot: "Moonshot AI",
	openai: "OpenAI",
	spacexsi: "SpaceXSI",
	thinkingmachines: "Thinking Machines",
	zai: "Z.ai",
};

const esc = (text: string): string => text.replace(/[\\`*_{}[\]<>|]/g, (ch) => `\\${ch}`);

const rows = (): readonly Row[] =>
	Object.entries(models)
		.map(([model, data]) => {
			const score = result(model);
			const tokens = usage(model);
			const spend = cost(model);
			return {
				atlas: data.benchmarks.atlas.score,
				cost: spend.ratio,
				cursorBench: data.benchmarks.cursorBench.score,
				error: score.error,
				frontier3d: data.benchmarks.frontier3d.score,
				frontierCode: data.benchmarks.frontierCode.score,
				frontierSwe: data.benchmarks.frontierSwe.score,
				uncertain: score.count * 2 < total || tokens.count * 2 < usageTotal || spend.count * 2 < costTotal,
				index: score.score,
				model,
				programBench: data.benchmarks.programBench.score,
				scored: score.count,
				tokens: tokens.ratio,
				vendor: data.vendor,
				vibe: data.benchmarks.vibe.score,
			};
		})
		.toSorted((a, b) => b.index - a.index || a.model.localeCompare(b.model));

const table = (list: readonly Row[]): string => {
	const head = ["Model", "Vendor", "Index", "Error", "Scored", "Tokens", "Cost", "Atlas", "CursorBench", "Frontier3D", "FrontierCode", "FrontierSWE", "ProgramBench", "Vibe"];
	const align = ["---", "---", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:"];
	const body = list.map((row) => [
		`${esc(row.model)}${row.uncertain ? " \u2020" : ""}`,
		vendorNames[row.vendor],
		row.index.toFixed(2),
		`${plusMinus}${row.error.toFixed(2)}`,
		`${row.scored}/${total}`,
		`${row.tokens.toFixed(2)}${times}`,
		`${row.cost.toFixed(2)}${times}`,
		row.atlas === null ? dash : row.atlas.toFixed(2),
		row.cursorBench === null ? dash : row.cursorBench.toFixed(1),
		row.frontier3d === null ? dash : String(Math.round(row.frontier3d)),
		row.frontierCode === null ? dash : row.frontierCode.toFixed(1),
		row.frontierSwe === null ? dash : row.frontierSwe.toFixed(1),
		row.programBench === null ? dash : row.programBench.toFixed(2),
		row.vibe === null ? dash : row.vibe.toFixed(2),
	]);
	return [head, align, ...body].map((line) => `| ${line.join(" | ")} |`).join("\n");
};

const base = "https://git-aarvin.github.io/mei/out/";

const chart = (title: string, file: string): string => `![${title}](${base}${file})`;

export function readme(): string {
	const list = rows();
	return [
		`The Models Engineering Index ${VERSION} combines various high-quality evaluations to accurately assess language models\u2019 engineering performance. Rather than simply passing tests or brute-forcing problems, the included evaluations measure the maintainability and quality of output for a more meaningful score.`,
		"",
		"## Index",
		"",
		"Higher is better. Whiskers are one standard error.",
		"",
		chart("Index by model", "index.svg"),
		"",
		"## Tokens",
		"",
		`Tokens used, relative to the typical model at 1${times}. Fewer is better.`,
		"",
		chart("Relative token usage by model", "tokens.svg"),
		"",
		"## Cost",
		"",
		`Cost to run, relative to the typical model at 1${times}. Lower is better.`,
		"",
		chart("Relative cost by model", "costs.svg"),
		"",
		"## Trade-offs",
		"",
		"Fewer tokens or lower cost sits further right, so up and to the right is best.",
		"",
		chart("Index against relative token usage", "tokens-to-index.svg"),
		"",
		chart("Index against relative cost", "costs-to-index.svg"),
		"",
		"## Table",
		"",
		"A dash means the model was not scored on that benchmark. \u2020 marks uncertain models.",
		"",
		table(list),
		"",
		"## Method",
		"",
		"1. Each benchmark score becomes a z-score: how far the model sits above or below the average model on that benchmark, in standard deviations.",
		`2. The index is the mean of a model\u2019s z-scores, rescaled so the typical model sits at ${SCALE_CENTER} and one standard deviation across these models is ${SCALE_SPREAD} points. A model missing a benchmark is averaged over the ones it has.`,
		"3. Error starts from each benchmark\u2019s standard error. Atlas publishes a 95% margin, which is divided by 1.96. CursorBench 4.1 does not publish a standard error or task count, so it is omitted from the error sum while still counted in the benchmark average. Frontier3D publishes an asymmetric 95% confidence interval; half its total width is divided by 1.96. Frontier\u2019s comes from a binomial on its task count. FrontierSWE\u2019s published margin, half the spread between its worst and best of five runs, is used as is, falling back to a binomial on its 34 tasks where none is published. ProgramBench\u2019s and Vibe\u2019s published standard errors are used as is. These are converted to z-score units, combined as a root sum of squares, divided by the number of benchmarks and rescaled the same way.",
		`4. Tokens and cost are compared on a log scale. For each benchmark, take the log of a model\u2019s usage minus the average log across models, then average that over the benchmarks the model has and undo the log. 1${times} is the typical model, 2${times} is twice that and so on.`,
		"",
		"## Caveats",
		"",
		"- Errors combine the benchmarks as if they were independent, so they may understate the real uncertainty.",
		"- Scores are relative to this set of models, using fixed averages and spreads. They are not absolute units.",
		"- Uncertain models are scored on under half of the benchmarks for a metric. Their position is less certain and not strictly comparable.",
		"",
		"## Credits",
		"",
		"- CursorBench 4.1: [Cursor](https://cursor.com/cursorbench)",
		"- Frontier3D: [Million](https://www.frontier-3d.com/)",
		"- FrontierCode: [Cognition](https://cognition.com/)",
		"- FrontierSWE: [Proximal](https://www.frontierswe.com/)",
		"- SWE Atlas: [Scale](https://scale.com/)",
		"- ProgramBench: [Vals AI](https://www.vals.ai/benchmarks/programbench)",
		"- Vibe Code Bench: [Vals AI](https://www.vals.ai/home)",
		"",
		"Made with <3 by [Aarvin Roshin](https://github.com/git-aarvin). Typeset in [Nimbus Sans L](https://open-foundry.com/fonts/nimbus-sans-l).",
		"",
		"## License",
		"",
		"See [LICENSE.md](LICENSE.md).",
	].join("\n");
}
