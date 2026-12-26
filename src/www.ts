import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { SCALE_CENTER, SCALE_SPREAD, VERSION } from "./constants.ts";
import { models, type Vendor } from "./data.ts";
import { result, total } from "./index.ts";
import { cost, costTotal } from "./costs.ts";
import { pareto } from "./pareto.ts";
import { colors, hatch, tint, vendors } from "./svg.ts";
import { usage, usageTotal } from "./tokens.ts";

type Row = {
	readonly model: string;
	readonly vendor: Vendor;
	readonly index: number;
	readonly error: number;
	readonly scored: number;
	readonly tokens: number;
	readonly tokensScored: number;
	readonly cost: number;
	readonly costScored: number;
	readonly uncertain: boolean;
	readonly atlas: number | null;
	readonly cursorBench: number | null;
	readonly frontier3d: number | null;
	readonly frontierCode: number | null;
	readonly frontierSwe: number | null;
	readonly programBench: number | null;
	readonly vibe: number | null;
};

type Scatter = {
	readonly id: string;
	readonly title: string;
	readonly xLabel: string;
	readonly mode: "log" | "sqrt" | "atan-log";
	readonly xMin: number;
	readonly xMax: number;
	readonly xTicks: readonly number[];
	readonly yMax: number;
	readonly yTicks: readonly number[];
	readonly points: readonly {
		readonly model: string;
		readonly vendor: Vendor;
		readonly score: number;
		readonly ratio: number;
		readonly uncertain: boolean;
	}[];
	readonly pareto: readonly string[];
};

type Payload = {
	readonly rows: readonly Row[];
	readonly scatters: readonly Scatter[];
};

type Bar = {
	readonly model: string;
	readonly vendor: Vendor;
	readonly value: number;
	readonly error?: number;
	readonly partial: boolean;
	readonly note: string;
};

const root = join(import.meta.dirname, "..");
const times = "\u00d7";
const plusMinus = "\u00b1";
const dash = "\u2013";
const step = 10;
const logTicks = [100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001] as const;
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
const vendorKeys = Object.keys(vendors) as readonly Vendor[];

const esc = (text: string): string =>
	text.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
const num = (value: number): number => Math.round(value * 1000) / 1000;
const fill = (vendor: Vendor, partial: boolean): string => (partial ? `url(#partial-${vendor})` : `var(--v-${vendor})`);

const rows: readonly Row[] = Object.entries(models)
	.map(([model, data]) => {
		const index = result(model);
		const tokens = usage(model);
		const spend = cost(model);
		return {
			atlas: data.benchmarks.atlas.score,
			cost: spend.ratio,
			costScored: spend.count,
			cursorBench: data.benchmarks.cursorBench.score,
			error: index.error,
			frontier3d: data.benchmarks.frontier3d.score,
			frontierCode: data.benchmarks.frontierCode.score,
			frontierSwe: data.benchmarks.frontierSwe.score,
			uncertain: index.count * 2 < total || tokens.count * 2 < usageTotal || spend.count * 2 < costTotal,
			index: index.score,
			model,
			programBench: data.benchmarks.programBench.score,
			scored: index.count,
			tokens: tokens.ratio,
			tokensScored: tokens.count,
			vendor: data.vendor,
			vibe: data.benchmarks.vibe.score,
		};
	})
	.toSorted((a, b) => b.index - a.index);

const scatterOf = (
	id: string,
	title: string,
	xLabel: string,
	mode: "log" | "sqrt" | "atan-log",
	ratio: (row: Row) => number,
	uncertain: (row: Row) => boolean,
): Scatter => {
	const ratios = rows.map(ratio);
	const maxRatio = Math.max(...ratios);
	const minRatio = Math.min(...ratios);
	const linearMax = Math.ceil(maxRatio / 2) * 2;
	const isLogTicks = mode === "log" || mode === "atan-log";
	const xMax = isLogTicks ? (logTicks.toReversed().find((t) => t >= maxRatio) ?? maxRatio) : linearMax;
	const xMin = isLogTicks ? (logTicks.find((t) => t <= minRatio) ?? minRatio) : 0;
	const xTicks =
		isLogTicks
			? logTicks.filter((t) => t <= xMax && t >= xMin)
			: [
					...Array.from({ length: Math.floor(linearMax / 2) }, (_, i) => linearMax - i * 2),
					...(linearMax >= 1 ? [1] : []),
					0,
				];
	const yMax = Math.ceil(Math.max(...rows.map((row) => row.index)) / step) * step;
	const points = rows.map((row) => ({
		uncertain: uncertain(row),
		model: row.model,
		ratio: ratio(row),
		score: row.index,
		vendor: row.vendor,
	}));
	const scaleX = (r: number): number => (mode === "atan-log" ? Math.atan(Math.log(r)) : mode === "log" ? Math.log(r) : Math.sqrt(r));
	const front = pareto(points, scaleX).map(({ model }) => model);
	return {
		id,
		mode,
		pareto: front,
		points,
		title,
		xLabel,
		xMax,
		xMin,
		xTicks,
		yMax,
		yTicks: Array.from({ length: yMax / step + 1 }, (_, i) => i * step),
	};
};

const scatters: readonly Scatter[] = [
	scatterOf("tokens-to-index", "Index against tokens", "Relative token usage", "log", (row) => row.tokens, (row) => row.scored * 2 < total || row.tokensScored * 2 < usageTotal),
	scatterOf("costs-to-index", "Index against cost", "Relative cost", "atan-log", (row) => row.cost, (row) => row.scored * 2 < total || row.costScored * 2 < costTotal),
];

const payload: Payload = {
	rows,
	scatters,
};

function client(data: Payload): void {
	const NS = "http://www.w3.org/2000/svg";
	const CAP = 0.729;
	const DESC = 0.22;
	type Box = { x0: number; y0: number; x1: number; y1: number };

	const find = <T extends Element>(selector: string): T[] => [...document.querySelectorAll<T>(selector)];
	const make = (tag: string, attrs: Record<string, string | number>, text?: string): SVGElement => {
		const node = document.createElementNS(NS, tag) as SVGElement;
		for (const [key, value] of Object.entries(attrs)) {
			node.setAttribute(key, String(value));
		}
		if (text !== undefined) {
			node.textContent = text;
		}
		return node;
	};

	const vendorOf = new Map(data.rows.map((row) => [row.model, row.vendor] as const));
	const uncertainOf = new Map(data.rows.map((row) => [row.model, row.uncertain] as const));
	const boxes = find<HTMLInputElement>("[data-chip]");
	const uncertainBox = document.querySelector<HTMLInputElement>("[data-uncertain]")!;

	const hidden = (model: string): boolean =>
		(!uncertainBox.checked && uncertainOf.get(model) === true) ||
		boxes.some((box) => box.dataset["chip"] === vendorOf.get(model) && !box.checked);

	const apply = (): void => {
		const off = new Set(boxes.filter((box) => !box.checked).map((box) => box.dataset["chip"]!));
		for (const node of find<HTMLElement>("[data-model]")) {
			const model = node.dataset["model"]!;
			node.dataset["state"] =
				!uncertainBox.checked && uncertainOf.get(model) === true ? "hide" : off.has(vendorOf.get(model) ?? "") ? "off" : "on";
		}
	};
	for (const box of [...boxes, uncertainBox]) {
		box.addEventListener("change", apply);
	}

	for (const chart of find<HTMLElement>("ol.bars")) {
		const ceiling = Number(chart.dataset["ceiling"]);
		const min = Number(chart.dataset["min"] ?? 0);
		const isLog = chart.dataset["scale"] === "log";
		const ratio = chart.dataset["unit"] === "ratio";
		const logMin = isLog ? Math.log(min) : 0;
		const logMax = isLog ? Math.log(ceiling) : 0;
		const percentOf = (value: number): number =>
			isLog ? ((Math.log(value) - logMin) / (logMax - logMin)) * 100 : ((value - min) / (ceiling - min)) * 100;
		const lines = [...chart.querySelectorAll<SVGLineElement>(".guide")];
		const tag = chart.querySelector<HTMLElement>(".guide-label")!;
		const track = chart.querySelector<HTMLElement>(".axis")!;
		const move = (percent: number, text: string, shown: boolean): void => {
			for (const line of lines) {
				line.setAttribute("x1", `${percent}%`);
				line.setAttribute("x2", `${percent}%`);
				line.classList.toggle("idle", !shown);
			}
			tag.style.left = `${percent}%`;
			tag.textContent = text;
			tag.classList.toggle("idle", !shown);
		};
		const rest = (): void => (ratio ? move(percentOf(1), "1\u00d7", true) : move(0, "", false));
		const follow = (event: PointerEvent): void => {
			const rect = track.getBoundingClientRect();
			const fraction = (event.clientX - rect.left) / rect.width;
			if (fraction < 0 || fraction > 1) {
				rest();
				return;
			}
			const value = isLog ? Math.exp(logMin + fraction * (logMax - logMin)) : min + fraction * (ceiling - min);
			move(fraction * 100, ratio ? `${value.toFixed(2)}\u00d7` : value.toFixed(2), true);
		};
		chart.addEventListener("pointermove", follow);
		chart.addEventListener("pointerdown", follow);
		chart.addEventListener("pointerleave", rest);
		chart.addEventListener("pointercancel", rest);
	}

	const body = document.querySelector("tbody")!;
	const lines = new Map(find<HTMLTableRowElement>("tbody tr").map((line) => [line.dataset["model"]!, line] as const));
	const heads = find<HTMLTableCellElement>("th[data-key]");
	let key = "index";
	let direction = -1;
	for (const head of heads) {
		head.querySelector("button")!.addEventListener("click", () => {
			const next = head.dataset["key"]!;
			direction = next === key ? -direction : next === "model" || next === "vendor" ? 1 : -1;
			key = next;
			const value = (row: (typeof data.rows)[number]): number | string | null => row[key as keyof typeof row];
			const sorted = data.rows.slice().sort((a, b) => {
				const x = value(a);
				const y = value(b);
				if (x === null || y === null) {
					return x === y ? 0 : x === null ? 1 : -1;
				}
				const order = typeof x === "string" && typeof y === "string" ? x.localeCompare(y) : Number(x) - Number(y);
				return order * direction || a.model.localeCompare(b.model);
			});
			body.append(...sorted.map((row) => lines.get(row.model)!));
			for (const other of heads) {
				other.setAttribute("aria-sort", other === head ? (direction > 0 ? "ascending" : "descending") : "none");
			}
		});
	}

	const ctx = document.createElement("canvas").getContext("2d")!;
	ctx.font = "100px Nimbus, Helvetica, Arial, sans-serif";
	const span = (text: string, size: number): number => (ctx.measureText(text).width * size) / 100;
	const overlap = (a: Box, b: Box): number =>
		Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

	const draw = (box: HTMLElement, cfg: (typeof data.scatters)[number]): void => {
		const W = box.clientWidth;
		const H = box.clientHeight;
		if (W === 0 || H === 0) {
			return;
		}
		const label = 14;
		const small = 12;
		const gap = 8;
		const margin = 8;
		const radius = 5;
		const pad = 2;
		const yTickWidth = Math.max(...cfg.yTicks.map((tick) => span(String(tick), label)), span(`${"0".repeat(String(cfg.yMax).length)}.00`, label));
		const left = margin + label * (CAP + DESC) + gap + yTickWidth + gap;
		const plot = W - left - 20;
		const top = 12;
		const bottom = H - 48;
		const scaleX = (ratio: number): number =>
			cfg.mode === "atan-log" ? Math.atan(Math.log(ratio)) : cfg.mode === "log" ? Math.log(ratio) : Math.sqrt(ratio);
		const sMin = scaleX(cfg.xMin);
		const sMax = scaleX(cfg.xMax);
		const px = (ratio: number): number => left + ((sMax - scaleX(ratio)) / (sMax - sMin)) * plot;
		const py = (score: number): number => bottom - (score / cfg.yMax) * (bottom - top);
		const stroke = (d: string, color: string, extra: Record<string, string | number> = {}): SVGElement =>
			make("path", { class: "grid", d, fill: "none", style: `stroke:${color}`, "stroke-width": 1, ...extra });

		const nodes: SVGElement[] = [];
		for (const tick of cfg.yTicks) {
			nodes.push(stroke(`M${left} ${py(tick)}H${left + plot}`, "var(--bar)"));
		}
		const gridXs: number[] = [];
		const oneIdx = cfg.xTicks.indexOf(1);
		const everyOther = new Set(cfg.xTicks.filter((_, i) => (oneIdx < 0 ? i % 2 === 0 : (i - oneIdx) % 2 === 0)));
		for (const tick of cfg.xTicks.slice().sort((a, b) => Number(b === 1) - Number(a === 1) || Number(everyOther.has(b)) - Number(everyOther.has(a)))) {
			const x = px(tick);
			if (tick === 1 || gridXs.every((other) => Math.abs(x - other) >= 32)) {
				gridXs.push(x);
				if (tick !== 1) {
					nodes.push(stroke(`M${x} ${top}V${bottom}`, "var(--bar)"));
				}
			}
		}
		if (1 >= cfg.xMin && 1 <= cfg.xMax) {
			nodes.push(stroke(`M${px(1)} ${top}V${bottom}`, "var(--muted)", { "stroke-dasharray": "3 3" }));
		}
		const byModel = new Map(cfg.points.map((point) => [point.model, point] as const));
		const frontier = cfg.pareto.map((model) => byModel.get(model)!);
		if (frontier.length > 1) {
			nodes.push(
				stroke(`M${frontier.map((p) => `${px(p.ratio)} ${py(p.score)}`).join("L")}`, "var(--pareto)", {
					"stroke-width": 1.25,
				}),
			);
		}

		const tickBaseline = bottom + gap + label * CAP;
		const guide = { fill: "none", style: "stroke:var(--pareto)", "stroke-width": 1 };
		const across = make("g", { class: "xh" }, undefined);
		across.append(make("path", { d: `M${left} 0H${left + plot}`, ...guide }));
		const down = make("g", { class: "xh" }, undefined);
		down.append(make("path", { d: `M0 ${top}V${bottom}`, ...guide }));
		const xTag = make("g", { class: "xh" }, undefined);
		const xText = make("text", { class: "tick xv", x: 0, y: tickBaseline, "text-anchor": "middle" });
		xTag.append(xText);
		const yTag = make("g", { class: "xh" }, undefined);
		const yText = make("text", { class: "tick xv", x: left - gap, y: (label * CAP) / 2, "text-anchor": "end" });
		yTag.append(yText);
		nodes.push(across, down);
		const titleX = margin + (label * CAP) / 2;
		const yMid = (top + bottom) / 2;
		nodes.push(
			make("text", { class: "tick", x: titleX, y: yMid + (label * CAP) / 2, "text-anchor": "middle", transform: `rotate(-90 ${titleX} ${yMid})` }, "Index"),
		);
		for (const tick of cfg.yTicks) {
			nodes.push(make("text", { class: "tick num", x: left - gap, y: py(tick) + (label * CAP) / 2, "text-anchor": "end" }, String(tick)));
		}
		const taken: Box[] = [];
		for (const tick of cfg.xTicks.slice().sort((a, b) => Number(b === 1) - Number(a === 1))) {
			const text = `${tick}\u00d7`;
			const half = span(text, label) / 2;
			const box: Box = { x0: px(tick) - half - 6, x1: px(tick) + half + 6, y0: 0, y1: 1 };
			if (taken.every((other) => overlap(box, other) === 0)) {
				taken.push(box);
				nodes.push(make("text", { class: "tick num", x: px(tick), y: tickBaseline, "text-anchor": "middle" }, text));
			}
		}
		nodes.push(make("text", { class: "tick", x: left + plot / 2, y: tickBaseline + gap + label * CAP, "text-anchor": "middle" }, cfg.xLabel));

		const dots = cfg.points.map((point) => ({ ...point, x: px(point.ratio), y: py(point.score) }));
		const dotBoxes: Box[] = dots.map(({ x, y }) => ({ x0: x - radius - 1.5, x1: x + radius + 1.5, y0: y - radius - 1.5, y1: y + radius + 1.5 }));
		const boxOf = (anchor: string, text: string, x: number, y: number): Box => {
			const w = span(text, small);
			const start = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
			return { x0: start - pad, x1: start + w + pad, y0: y - small * CAP - pad, y1: y + small * DESC + pad };
		};
		const placed: Box[] = [];
		const order = dots
			.map((dot, position) => ({ dot, position }))
			.sort((a, b) => Number(cfg.pareto.includes(b.dot.model)) - Number(cfg.pareto.includes(a.dot.model)) || b.dot.score - a.dot.score);
		const labels: SVGElement[] = [];
		const labelOf = new Map<string, SVGElement>();
		const dotOf = new Map<string, SVGElement>();
		for (const { dot, position } of order) {
			const mid = dot.y + (small * CAP) / 2;
			const above = dot.y - radius - 2 - small * DESC;
			const below = dot.y + radius + 2 + small * CAP;
			const options = [
				{ anchor: "start", x: dot.x + radius + 2.5, y: mid },
				{ anchor: "end", x: dot.x - radius - 2.5, y: mid },
				{ anchor: "middle", x: dot.x, y: above },
				{ anchor: "middle", x: dot.x, y: below },
				{ anchor: "start", x: dot.x + radius + 2, y: above },
				{ anchor: "start", x: dot.x + radius + 2, y: below },
				{ anchor: "end", x: dot.x - radius - 2, y: above },
				{ anchor: "end", x: dot.x - radius - 2, y: below },
			];
			let best = options[0]!;
			let bestPenalty = Number.POSITIVE_INFINITY;
			for (const option of options) {
				const box = boxOf(option.anchor, dot.model, option.x, option.y);
				const outside = box.x0 < left + 1 || box.x1 > W - margin || box.y0 < top + 1 || box.y1 > bottom - 1;
				const onDots = dotBoxes.reduce((sum, other, index) => (index === position ? sum : sum + overlap(box, other)), 0);
				const padded: Box = { x0: box.x0 - 2, x1: box.x1 + 2, y0: box.y0 - 1, y1: box.y1 + 1 };
				const onLabels = placed.reduce((sum, other) => sum + overlap(padded, other), 0);
				const penalty = (outside ? 100000 : 0) + onDots * 1000 + onLabels * 100;
				if (penalty < bestPenalty) {
					best = option;
					bestPenalty = penalty;
				}
				if (penalty === 0) {
					break;
				}
			}
			if (bestPenalty === 0) {
				placed.push(boxOf(best.anchor, dot.model, best.x, best.y));
			}
			const text = make("text", { class: bestPenalty === 0 ? "lab" : "lab spare", x: best.x, y: best.y, "text-anchor": best.anchor, "data-model": dot.model }, dot.model);
			labelOf.set(dot.model, text);
			labels.push(text);
		}
		nodes.push(...labels);
		for (const dot of dots) {
			const circle = make("circle", {
				class: "dot",
				cx: dot.x,
				cy: dot.y,
				r: radius,
				style: `fill:${dot.uncertain ? `url(#partial-${dot.vendor})` : `var(--v-${dot.vendor})`};stroke:var(--bg)`,
				"stroke-width": 1.5,
				"data-model": dot.model,
			});
			dotOf.set(dot.model, circle);
			nodes.push(circle);
		}
		nodes.push(xTag, yTag);

		const svg = make("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": `${cfg.title}. The table below has the numbers.` });
		svg.append(...nodes);

		box.replaceChildren(svg);
		apply();

		const place = (node: SVGElement, x: number, y: number): void => {
			node.style.transform = `translate(${x}px,${y}px)`;
		};
		let current: string | null = null;
		const release = (): void => {
			if (current === null) {
				return;
			}
			dotOf.get(current)?.classList.remove("on");
			labelOf.get(current)?.classList.remove("on");
			svg.classList.remove("hot");
			current = null;
		};
		const snap = (event: PointerEvent): void => {
			const rect = svg.getBoundingClientRect();
			const mx = event.clientX - rect.left;
			const my = event.clientY - rect.top;
			let near: (typeof dots)[number] | undefined;
			let nearest = Number.POSITIVE_INFINITY;
			for (const dot of dots) {
				const distance = (dot.x - mx) ** 2 + (dot.y - my) ** 2;
				if (!hidden(dot.model) && distance < nearest) {
					nearest = distance;
					near = dot;
				}
			}
			if (near === undefined || near.model === current) {
				return;
			}
			const entering = current === null;
			if (entering) {
				svg.classList.add("jump");
			}
			const xValue = `${near.ratio.toFixed(2)}\u00d7`;
			const half = span(xValue, label) / 2;
			xText.textContent = xValue;
			yText.textContent = near.score.toFixed(2);
			const paint = `fill:var(--v-${near.vendor})`;
			xText.setAttribute("style", paint);
			yText.setAttribute("style", paint);
			place(across, 0, near.y);
			place(down, near.x, 0);
			place(xTag, Math.min(Math.max(near.x, margin + half), W - margin - half), 0);
			place(yTag, 0, near.y);
			if (current !== null) {
				dotOf.get(current)?.classList.remove("on");
				labelOf.get(current)?.classList.remove("on");
			}
			dotOf.get(near.model)?.classList.add("on");
			labelOf.get(near.model)?.classList.add("on");
			current = near.model;
			if (entering) {
				svg.getBoundingClientRect();
				svg.classList.remove("jump");
				svg.classList.add("hot");
			}
		};
		box.onpointermove = snap;
		box.onpointerdown = snap;
		box.onpointerleave = release;
		box.onpointercancel = release;
	};

	const start = (): void => {
		for (const box of find<HTMLElement>("[data-scatter]")) {
			const cfg = data.scatters.find((item) => item.id === box.dataset["scatter"])!;
			let seen = 0;
			new ResizeObserver(() => {
				if (box.clientWidth !== seen) {
					seen = box.clientWidth;
					draw(box, cfg);
				}
			}).observe(box);
		}
	};
	document.fonts.load("14px Nimbus").then(start, start);
	apply();
}

const bars = (
	items: readonly Bar[],
	ceiling: number,
	unit: "index" | "ratio",
	noteTotal: number,
	min = 0,
	scale: "linear" | "log" = "linear",
): string => {
	const isLog = scale === "log";
	const logMin = isLog ? Math.log(min) : 0;
	const logMax = isLog ? Math.log(ceiling) : 0;
	const x = (value: number): string => {
		const pct = isLog ? ((Math.log(value) - logMin) / (logMax - logMin)) * 100 : ((value - min) / (ceiling - min)) * 100;
		return `${num(Math.max(0, pct))}%`;
	};
	const ratio = unit === "ratio";
	const at = ratio ? x(1) : "0%";
	const line = `<line class="guide${ratio ? "" : " idle"}" x1="${at}" x2="${at}" y1="0" y2="32" style="stroke:var(--muted)" stroke-width="1" stroke-dasharray="4 4"/>`;
	const head = `<li class="row head" aria-hidden="true"><div class="axis"><span class="guide-label${ratio ? "" : " idle"}" style="left:${at}">${ratio ? `1${times}` : ""}</span></div></li>`;
	return [
		`<ol class="bars${ratio ? " plain" : ""}" role="list" data-min="${min}" data-ceiling="${ceiling}" data-scale="${scale}" data-unit="${unit}">`,
		head,
		...items.map(({ error, model, note, partial, value, vendor }) => {
			const mid = 16;
			const cap = (at: number): string => `<line x1="${x(at)}" x2="${x(at)}" y1="${mid - 4}" y2="${mid + 4}"/>`;
			const whisker =
				error === undefined
					? ""
					: `<g style="stroke:var(--text)" stroke-width="1.5"><line x1="${x(value - error)}" x2="${x(value + error)}" y1="${mid}" y2="${mid}"/>${cap(value - error)}${cap(value + error)}</g>`;
			const label = unit === "index" ? value.toFixed(2) : `${value.toFixed(2)}${times}`;
			return [
				`<li class="row" data-model="${esc(model)}" data-vendor="${vendor}">`,
				`<span class="name">${esc(model)}</span>`,
				`<svg class="track" height="32" focusable="false" aria-hidden="true">`,
				`<rect y="7" width="100%" height="18" style="fill:var(--bar)"/>`,
				`<rect y="7" width="${x(value)}" height="18" style="fill:${fill(vendor, partial)}"/>`,
				whisker,
				line,
				`</svg>`,
				`<span class="val">${label}${partial ? `<span class="sr"> (${note} of ${noteTotal} benchmarks)</span>` : ""}</span>`,
				error === undefined ? "" : `<span class="err">${plusMinus}${error.toFixed(2)}</span>`,
				`</li>`,
			].join("");
		}),
		"</ol>",
	].join("");
};

const indexCeiling = Math.ceil(Math.max(...rows.map((row) => row.index + row.error)) / step) * step;
const indexBars = bars(
	rows.map((row) => ({ error: row.error, model: row.model, note: String(row.scored), partial: row.scored * 2 < total, value: row.index, vendor: row.vendor })),
	indexCeiling,
	"index",
	total,
);
const tokenRows = rows.toSorted((a, b) => a.tokens - b.tokens);
const tokenMin = logTicks.find((t) => t <= Math.min(...tokenRows.map((row) => row.tokens))) ?? Math.min(...tokenRows.map((row) => row.tokens));
const tokenMax = logTicks.toReversed().find((t) => t >= Math.max(...tokenRows.map((row) => row.tokens))) ?? Math.max(...tokenRows.map((row) => row.tokens));
const tokenBars = bars(
	tokenRows.map((row) => ({ model: row.model, note: String(row.tokensScored), partial: row.tokensScored * 2 < usageTotal, value: row.tokens, vendor: row.vendor })),
	tokenMax,
	"ratio",
	usageTotal,
	tokenMin,
	"log",
);
const costRows = rows.toSorted((a, b) => a.cost - b.cost);
const costMin = logTicks.find((t) => t <= Math.min(...costRows.map((row) => row.cost))) ?? Math.min(...costRows.map((row) => row.cost));
const costMax = logTicks.toReversed().find((t) => t >= Math.max(...costRows.map((row) => row.cost))) ?? Math.max(...costRows.map((row) => row.cost));
const costBars = bars(
	costRows.map((row) => ({ model: row.model, note: String(row.costScored), partial: row.costScored * 2 < costTotal, value: row.cost, vendor: row.vendor })),
	costMax,
	"ratio",
	costTotal,
	costMin,
	"log",
);

const swatchOf = (paint: string): string =>
	`<svg class="sw" width="14" height="14" focusable="false" aria-hidden="true"><rect width="14" height="14" style="fill:${paint}"/></svg>`;
const swatch = (vendor: Vendor, partial: boolean): string => swatchOf(fill(vendor, partial));

const columns: readonly {
	readonly key: keyof Row;
	readonly label: string;
	readonly aria?: string;
	readonly cell: (row: Row) => string;
}[] = [
	{ cell: (row) => `<span class="who">${swatch(row.vendor, row.uncertain)}${esc(row.model)}</span>`, key: "model", label: "Model" },
	{ cell: (row) => vendorNames[row.vendor], key: "vendor", label: "Vendor" },
	{ cell: (row) => row.index.toFixed(2), key: "index", label: "Index" },
	{ aria: "Error, one standard error", cell: (row) => `${plusMinus}${row.error.toFixed(2)}`, key: "error", label: "Error" },
	{ aria: `Benchmarks scored out of ${total}`, cell: (row) => `${row.scored}/${total}`, key: "scored", label: "Scored" },
	{ cell: (row) => `${row.tokens.toFixed(2)}${times}`, key: "tokens", label: "Tokens" },
	{ cell: (row) => `${row.cost.toFixed(2)}${times}`, key: "cost", label: "Cost" },
	{ cell: (row) => (row.atlas === null ? dash : row.atlas.toFixed(2)), key: "atlas", label: "Atlas" },
	{ cell: (row) => (row.cursorBench === null ? dash : row.cursorBench.toFixed(1)), key: "cursorBench", label: "CursorBench" },
	{ cell: (row) => (row.frontier3d === null ? dash : String(Math.round(row.frontier3d))), key: "frontier3d", label: "Frontier3D" },
	{ cell: (row) => (row.frontierCode === null ? dash : row.frontierCode.toFixed(1)), key: "frontierCode", label: "FrontierCode" },
	{ cell: (row) => (row.frontierSwe === null ? dash : row.frontierSwe.toFixed(1)), key: "frontierSwe", label: "FrontierSWE" },
	{ cell: (row) => (row.programBench === null ? dash : row.programBench.toFixed(2)), key: "programBench", label: "ProgramBench" },
	{ cell: (row) => (row.vibe === null ? dash : row.vibe.toFixed(2)), key: "vibe", label: "Vibe" },
];

const table = [
	`<div class="scroll" role="region" aria-label="Models table">`,
	`<table>`,
	`<caption class="sr">Models with their index, error, benchmarks scored, relative tokens and cost, and individual benchmark scores</caption>`,
	`<thead><tr>`,
	...columns.map(
		({ aria, key, label }) =>
			`<th scope="col" data-key="${key}" aria-sort="${key === "index" ? "descending" : "none"}"><button type="button"${aria === undefined ? "" : ` aria-label="${esc(aria)}"`}>${label}<span class="dir" aria-hidden="true"></span></button></th>`,
	),
	`</tr></thead>`,
	`<tbody>`,
	...rows.map((row) => `<tr data-model="${esc(row.model)}" data-vendor="${row.vendor}">${columns.map(({ cell }) => `<td>${cell(row)}</td>`).join("")}</tr>`),
	`</tbody>`,
	`</table>`,
	`</div>`,
].join("");

const csvCell = (value: string | number | null): string => {
	const text = value === null ? "" : String(value);
	return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
const csv = [
	["model", "vendor", "index", "error", "benchmarks_scored", "tokens_ratio", "cost_ratio", "atlas", "cursorbench", "frontier3d", "frontiercode", "frontierswe", "programbench", "vibe"],
	...rows.map((row) => [row.model, row.vendor, row.index.toFixed(4), row.error.toFixed(4), row.scored, row.tokens.toFixed(4), row.cost.toFixed(4), row.atlas, row.cursorBench, row.frontier3d, row.frontierCode, row.frontierSwe, row.programBench, row.vibe]),
]
	.map((line) => line.map(csvCell).join(","))
	.join("\n");
const json = JSON.stringify(
	rows.map((row) => ({
		benchmarks: models[row.model]!.benchmarks,
		cost_ratio: row.cost,
		error: row.error,
		index: row.index,
		model: row.model,
		tokens_ratio: row.tokens,
		vendor: row.vendor,
	})),
	null,
	2,
);
const dataUri = (type: string, text: string): string => `data:${type};charset=utf-8,${encodeURIComponent(`${text}\n`)}`;

const chips = [
	...vendorKeys.map((vendor) => `<label class="chip"><input type="checkbox" data-chip="${vendor}" style="--c:var(--v-${vendor})" checked autocomplete="off">${vendorNames[vendor]}</label>`),
	`<label class="chip"><span class="check"><input type="checkbox" data-uncertain style="--c:var(--muted)" checked autocomplete="off">${swatchOf("url(#partial-muted)")}</span>Uncertain</label>`,
].join("");

const patterns = [...vendorKeys, "muted"]
	.map(
		(name) =>
			`<pattern id="partial-${name}" width="${hatch.gap}" height="${hatch.gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${hatch.gap}" height="${hatch.gap}" style="fill:var(--v-${name})"/><rect width="${hatch.stroke}" height="${hatch.gap}" style="fill:var(--t-${name})"/></pattern>`,
	)
	.join("");

const legend = `<p class="legend"><span><i class="legend-line" aria-hidden="true"></i>Pareto</span></p>`;

const best = new Map<Vendor, number>();
for (const { index, vendor } of rows) {
	best.set(vendor, Math.max(best.get(vendor) ?? Number.NEGATIVE_INFINITY, index));
}
const podium = [...best].toSorted((a, b) => b[1] - a[1]).slice(0, 3);
const podiumTotal = podium.reduce((sum, [, score]) => sum + score, 0);
const favicon = ((): string => {
	let angle = -Math.PI / 2;
	const slices = podium.map(([vendor, score]) => {
		const sweep = (score / podiumTotal) * 2 * Math.PI;
		const from = angle;
		angle += sweep;
		const point = (a: number): string => `${num(16 + 16 * Math.cos(a))} ${num(16 + 16 * Math.sin(a))}`;
		return `<path d='M16 16L${point(from)}A16 16 0 ${sweep > Math.PI ? 1 : 0} 1 ${point(angle)}Z' fill='${vendors[vendor]}'/>`;
	});
	return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'>${slices.join("")}</svg>`;
})();

const icon = vendorKeys.reduce(
	(markup, vendor) => markup.replaceAll(`fill='${vendors[vendor]}'`, `style='fill:var(--v-${vendor})'`),
	favicon.replace("<svg ", "<svg class='pi' aria-hidden='true' focusable='false' "),
);

const mix = (hex: string, target: string, amount: number): string =>
	`#${[1, 3, 5]
		.map((start) => Math.round(parseInt(hex.slice(start, start + 2), 16) * (1 - amount) + parseInt(target.slice(start, start + 2), 16) * amount).toString(16).padStart(2, "0"))
		.join("")}`;
const light = { bar: colors.bar, bg: colors.halo, muted: colors.muted, off: "#bdbdbd", pareto: colors.pareto, rule: colors.rule, sel: "#d4d4d4", text: colors.text };
const dark = { bar: "#2c2c2c", bg: "#1a1a1a", muted: "#8a8a8a", off: "#555555", pareto: "#6e6e6e", rule: "#444444", sel: "#3a3a3a", text: "#c8c8c8" };
const theme = (palette: typeof light, shade: (hex: string) => string, stripe: (hex: string) => string): string =>
	[
		...Object.entries(palette).map(([name, value]) => `--${name}:${value}`),
		...vendorKeys.flatMap((vendor) => [`--v-${vendor}:${shade(vendors[vendor])}`, `--t-${vendor}:${stripe(shade(vendors[vendor]))}`]),
		`--v-muted:${palette.muted}`,
		`--t-muted:${stripe(palette.muted)}`,
	].join(";");
const lightTheme = theme(light, (hex) => hex, (hex) => tint(hex, 0.55));
const darkTheme = theme(dark, (hex) => mix(hex, dark.bg, 0.3), (hex) => mix(hex, dark.bg, 0.55));

const font = (await readFile(join(import.meta.dirname, "..", "Nimbus.woff2"))).toString("base64");

const css = `
@font-face{font-family:Nimbus;src:url(data:font/woff2;base64,${font}) format("woff2");font-display:block}
:root{color-scheme:light dark;${lightTheme}}
@media (prefers-color-scheme:dark){:root{${darkTheme}}}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;scrollbar-gutter:stable}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.5 Nimbus,"Helvetica Neue",Helvetica,Arial,sans-serif;font-synthesis:none}
main{max-width:56rem;margin:0 auto;padding:24px max(16px,env(safe-area-inset-right)) 64px max(16px,env(safe-area-inset-left))}
h1,h2,h3{font-weight:400;margin:0}
h2{margin-top:56px;padding-top:8px;border-top:1px solid var(--rule);font-size:20px;line-height:1.2}
p{max-width:40rem;margin:0 0 12px}
.prose{max-width:34rem;margin:16px 0 48px;padding:0}
ul.prose{padding-left:20px}
.lede{max-width:34rem;margin-top:24px;font-size:20px;line-height:1.3}
.lede+.lede{margin-top:0;color:var(--muted)}
.pi{display:inline-block;width:.85em;height:.85em;margin-right:.3em;vertical-align:-.08em}
.credit{margin:16px 0 0;font-size:14px;color:var(--muted)}
h2+p{max-width:none;margin-top:8px;color:var(--muted)}
a{color:inherit;text-underline-offset:3px}
:focus-visible{outline:1px solid var(--text);outline-offset:2px}
::selection{background:var(--sel);color:var(--text)}
.controls{display:flex;flex-wrap:wrap;gap:0 20px;margin-top:20px}
button{font:inherit;color:inherit;border-radius:0}
.chip{display:inline-flex;align-items:center;gap:8px;min-height:32px;font-size:14px;cursor:pointer}
.chip input{appearance:none;-webkit-appearance:none;flex:none;width:14px;height:14px;margin:0;border:1px solid var(--c);border-radius:0;background:var(--bg);cursor:pointer}
.chip input:checked{background:var(--c)}
.check{position:relative;display:inline-flex;flex:none;width:14px;height:14px}
.check .sw{position:absolute;inset:0;display:block}
.check input{position:absolute;inset:0;z-index:1}
.chip input[data-uncertain]:checked{background:transparent;border-color:transparent}
.sw{flex:none;display:inline-block;vertical-align:-2px}
.legend{display:flex;flex-wrap:wrap;gap:4px 16px;margin:12px 0 0;font-size:14px;color:var(--muted)}
.legend span{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.legend-line{display:block;width:14px;height:0;border-top:1.25px solid var(--pareto)}
.bars{display:grid;grid-template-columns:max-content minmax(0,1fr) max-content max-content;column-gap:8px;margin:16px 0 0;padding:0;list-style:none;font-size:14px}
.bars.plain{grid-template-columns:max-content minmax(0,1fr) max-content}
.row{grid-column:1/-1;display:grid;grid-template-columns:subgrid;align-items:center;height:32px}
.row.head{height:20px}
.name,.val{text-align:right}
.err{color:var(--muted)}
.track{display:block;width:100%;height:32px;overflow:visible}
.axis{grid-column:2;position:relative;height:20px;color:var(--muted)}
.axis span{position:absolute;transform:translateX(-50%)}
h3{margin-top:24px;font-size:14px;color:var(--muted)}
.scatter{width:100%;height:400px;margin-top:8px;overflow:hidden;touch-action:pan-y}
.bars{touch-action:pan-y}
.idle{visibility:hidden}
.grid,.num,.lab,.dot,.xh{transition:opacity .1s ease-out}
.dot{transform-box:fill-box;transform-origin:center;transition:opacity .1s ease-out,transform .09s ease-out}
.xh{opacity:0;transition:opacity .1s ease-out,transform .09s ease-out}
.xh text{transition:fill .09s ease-out}
.xv{paint-order:stroke;stroke:var(--bg);stroke-width:4px;stroke-linejoin:round}
.lab.spare{opacity:0}
.hot .xh{opacity:1}
.hot .grid{opacity:.35}
.hot .num,.hot .lab{opacity:0}
.hot .lab.on{opacity:1}
.hot .dot{opacity:.2}
.hot .dot.on{opacity:1;transform:scale(1.4)}
.jump .xh{transition:none}
@media (prefers-reduced-motion:reduce){.scatter *{transition:none!important}}
@media (forced-colors:active){.chip input{border-color:CanvasText}.chip input:checked{background:CanvasText}.chip input[data-uncertain]:checked{background:transparent;border-color:CanvasText}}
.scatter svg{display:block}
.scatter img{display:block;max-width:100%;height:auto}
.tick{font-size:14px;fill:var(--muted)}
.lab{font-size:12px;fill:var(--text);paint-order:stroke;stroke:var(--bg);stroke-width:4px;stroke-linejoin:round}
:not(tr)[data-state=off]{opacity:.3}
[data-state=hide]{display:none}
.scroll{overflow-x:auto;margin:16px 0 0 -4px}
table{width:100%;min-width:46rem;border-collapse:collapse;font-size:14px}
th,td{padding:8px 10px;text-align:right;white-space:nowrap;border-bottom:1px solid var(--bar)}
th{font-weight:400;color:var(--muted);border-bottom-color:var(--rule)}
th:first-child,td:first-child{position:sticky;left:0;padding-left:4px;text-align:left;background:var(--bg)}
th button{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:0;border:0;background:none;color:inherit;font-size:inherit;cursor:pointer;text-align:inherit}
.who{display:inline-flex;align-items:center;gap:6px}
.dir{display:inline-block;width:1ch}
.dir::after{content:"\\2193";visibility:hidden}
[aria-sort=descending] .dir::after{visibility:visible}
[aria-sort=ascending] .dir::after{content:"\\2191";visibility:visible}
th[aria-sort]:not([aria-sort=none]){color:var(--text)}
tr[data-state=off] td{color:var(--off)}
tr[data-state=off] .sw{opacity:.3}
.method{counter-reset:step;list-style:none}
.method li{position:relative;padding-left:32px;margin-bottom:12px}
.method li::before{counter-increment:step;content:counter(step);position:absolute;left:0;color:var(--muted)}
.exports{display:grid;grid-template-columns:max-content 1fr;align-items:start;gap:0 24px;margin:16px 0 0;font-size:14px;line-height:1.5}
.exports dt{padding:6px 0;color:var(--muted)}
.exports dd{display:flex;flex-wrap:wrap;gap:0 16px;margin:0}
.exports a{display:block;padding:6px 0}
.sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (max-width:30rem){
.scatter{height:340px}
.exports{grid-template-columns:1fr;gap:0}
.exports dd{margin-bottom:12px}
.exports dt{padding-bottom:0}
}
@media (pointer:coarse){
.chip,th button{min-height:44px}
.exports dt,.exports a{padding:12px 0}
}
@media (max-width:30rem){
.chip{min-height:32px}
.row:not(.head){height:24px}
.track{margin:-4px 0}
}
`
	.trim()
	.replaceAll(/\n+/g, "\n");

const script = `(${client.toString().replaceAll(/^[ \t]+/gm, "")})(${JSON.stringify(payload).replaceAll("<", "\\u003c")})`;

const section = (id: string, title: string, intro: string, content: string): string =>
	`<section id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${esc(title)}</h2><p>${intro}</p>${content}</section>`;

const scatterBox = (id: string, file: string, title: string, alt: string): string =>
	`<h3>${esc(title)}</h3><div class="scatter" data-scatter="${id}"><noscript><img src="./out/${file}" alt="${esc(alt)}"></noscript></div>`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="${light.bg}" media="(prefers-color-scheme:light)">
<meta name="theme-color" content="${dark.bg}" media="(prefers-color-scheme:dark)">
<meta name="description" content="The Models Engineering Index combines various high-quality evaluations to accurately assess language models&#39; engineering performance.">
<title>Models Engineering Index ${VERSION}</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(favicon)}">
<style>
${css}
</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${patterns}</defs></svg>
<main>
<header>
<h1 class="sr">Models Engineering Index ${VERSION}</h1>
<p class="lede">The ${icon}Models Engineering Index ${VERSION} combines various high-quality evaluations to accurately assess language models&rsquo; engineering performance.</p>
<p class="lede">Rather than simply passing tests or brute-forcing problems, the included evaluations measure the maintainability and quality of output for a more meaningful score.</p>
<div class="controls" role="group" aria-label="Show models">${chips}</div>
</header>
${section("index", "Index", "Higher is better. Whiskers are one standard error.", indexBars)}
${section("tokens", "Tokens", "Tokens used, relative to the typical model at 1" + times + ". Fewer is better.", tokenBars)}
${section("cost", "Cost", "Cost to run, relative to the typical model at 1" + times + ". Lower is better.", costBars)}
${section(
	"tradeoffs",
	"Trade-offs",
	"Fewer tokens or lower cost sits further right, so up and to the right is best.",
	`${scatterBox("tokens-to-index", "tokens-to-index.svg", "Index against tokens", "Index against relative token usage")}${scatterBox("costs-to-index", "costs-to-index.svg", "Index against cost", "Index against relative cost")}${legend}`,
)}
${section("table", "Table", `Sort by any column. A dash means the model was not scored on that benchmark.`, table)}
<section id="method" aria-labelledby="method-title">
<h2 id="method-title">Method</h2>
<ol class="prose method" role="list">
<li>Each benchmark score becomes a z-score: how far the model sits above or below the average model on that benchmark, in standard deviations.</li>
<li>The index is the mean of a model&rsquo;s z-scores, rescaled so the typical model sits at ${SCALE_CENTER} and one standard deviation across these models is ${SCALE_SPREAD} points. A model missing a benchmark is averaged over the ones it has.</li>
<li>Error starts from each benchmark&rsquo;s standard error. Atlas publishes a 95% margin, which is divided by 1.96. CursorBench 4.1 does not publish a standard error or task count, so it is omitted from the error sum while still counted in the benchmark average. Frontier3D publishes an asymmetric 95% confidence interval; half its total width is divided by 1.96. FrontierCode&rsquo;s comes from a binomial on its task count. FrontierSWE&rsquo;s published margin, half the spread between its worst and best of five runs, is used as is, falling back to a binomial on its 34 tasks where none is published. ProgramBench&rsquo;s and Vibe&rsquo;s published standard errors are used as is. These are converted to z-score units, combined as a root sum of squares, divided by the number of benchmarks and rescaled the same way.</li>
<li>Tokens and cost are compared on a log scale. For each benchmark, take the log of a model&rsquo;s usage minus the average log across models, then average that over the benchmarks the model has and undo the log. 1${times} is the typical model, 2${times} is twice that and so on.</li>
</ol>
<h2>Caveats</h2>
<ul class="prose">
<li>Errors combine the benchmarks as if they were independent, so they may understate the real uncertainty.</li>
<li>Scores are relative to this set of models, using fixed averages and spreads. They are not absolute units.</li>
<li>Uncertain models, drawn hatched, are scored on under half of the benchmarks for a metric. Their position is less certain and not strictly comparable.</li>
</ul>
</section>
<section id="export" aria-labelledby="export-title">
<h2 id="export-title">Export</h2>
<dl class="exports">
<dt>Charts</dt>
<dd><a href="./out/index.svg" download>Index</a><a href="./out/tokens.svg" download>Tokens</a><a href="./out/costs.svg" download>Cost</a><a href="./out/tokens-to-index.svg" download>Tokens to index</a><a href="./out/costs-to-index.svg" download>Costs to index</a></dd>
<dt>Data</dt>
<dd><a href="${dataUri("text/csv", csv)}" download="mei.csv">CSV</a><a href="${dataUri("application/json", json)}" download="mei.json">JSON</a></dd>
</dl>
</section>
<section id="credits" aria-labelledby="credits-title">
<h2 id="credits-title">Credits</h2>
<dl class="exports">
<dt>CursorBench 4.1</dt>
<dd><a href="https://cursor.com/cursorbench" rel="noreferrer">Cursor</a></dd>
<dt>Frontier3D</dt>
<dd><a href="https://www.frontier-3d.com/" rel="noreferrer">Million</a></dd>
<dt>FrontierCode</dt>
<dd><a href="https://cognition.com/" rel="noreferrer">Cognition</a></dd>
<dt>FrontierSWE</dt>
<dd><a href="https://www.frontierswe.com/" rel="noreferrer">Proximal</a></dd>
<dt>SWE Atlas</dt>
<dd><a href="https://scale.com/" rel="noreferrer">Scale</a></dd>
<dt>ProgramBench</dt>
<dd><a href="https://www.vals.ai/benchmarks/programbench" rel="noreferrer">Vals AI</a></dd>
<dt>Vibe Code Bench</dt>
<dd><a href="https://www.vals.ai/home" rel="noreferrer">Vals AI</a></dd>
</dl>
<p class="credit">Made with &lt;3 by <a href="https://github.com/git-aarvin" rel="noreferrer">Aarvin Roshin</a>. Typeset in <a href="https://open-foundry.com/fonts/nimbus-sans-l" rel="noreferrer">Nimbus Sans L</a>. Source on <a href="https://github.com/git-aarvin/mei" rel="noreferrer">GitHub</a>.</p>
</section>
<section id="changes" aria-labelledby="changes-title">
<h2 id="changes-title">Changes</h2>
<ul class="prose">
<li>2.7 adds Gemini 4 Hydrogen from Google, Qwen 4 Max from Alibaba and GLM-5.4 from Z.ai, adds DeepSeek V4.1 Flash 1214's FrontierCode score, and resets the bases.</li>
<li>2.6 adds Frontier3D from Million as a seventh benchmark, with its cost included in the cost comparison, and resets the bases.</li>
<li>2.5 adds CursorBench 4.1 from Cursor as a sixth benchmark, with its tokens and cost included in the usage and cost comparisons, and resets the bases.</li>
<li>Ember 1.1 and Wonder Full from Meta have been added.</li>
<li>2.4 adds ProgramBench from Vals AI as a fifth benchmark, with its tokens and cost included in the usage and cost comparisons, and resets the bases. Models not yet scored on it are now marked incomplete.</li>
<li>2.3 resets the bases.</li>
<li>Opus and Sonnet 5.6 from Anthropic have been added.</li>
<li>2.2 adds SWE Atlas's costs and resets the bases.</li>
<li>Gemini Helium from Google has been added.</li>
<li>GPT-6.3 Astra from OpenAI has been added.</li>
<li>Grok 4.7 from SpaceXSI has been added.</li>
<li>2.1 adds FrontierSWE as a fourth benchmark, with its cost included in the cost comparison. Models not yet scored on it are now marked incomplete.</li>
<li>The index has been re-done as 2.0 over fewer, higher-quality evaluations as opposed to the large set of evaluations used in 1.0.</li>
</ul>
</section>
</main>
<script>${script}</script>
<script data-goatcounter="https://goat-aarvin.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
</body>
</html>
`;

await writeFile(join(root, "index.html"), html);