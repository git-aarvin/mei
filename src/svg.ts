import { cost, costTotal } from "./costs.ts";
import { models, type Vendor } from "./data.ts";
import { pareto } from "./pareto.ts";
import { result, total } from "./index.ts";
import { usage, usageTotal } from "./tokens.ts";

export const colors = {
	bar: "#ececec",
	halo: "#fff",
	muted: "#757575",
	pareto: "#9e9e9e",
	rule: "#000",
	text: "#1a1a1a",
} as const;

export const vendors: Readonly<Record<Vendor, string>> = {
	alibaba: "#65a30d",
	amazon: "#e47911",
	anthropic: "#fb2123",
	deepseek: "#4f46e5",
	google: "#ffbe00",
	meta: "#325eaf",
	minimax: "#e11d74",
	moonshot: "#0284c7",
	openai: "#2e9d4a",
	spacexsi: "#8e44ad",
	thinkingmachines: "#0d9488",
	zai: "#334155",
};

export const hatch = { gap: 5, stroke: 2 } as const;

export function tint(hex: string, amount: number): string {
	const channels = [1, 3, 5].map((start) => {
		const channel = parseInt(hex.slice(start, start + 2), 16);
		return Math.round(channel + (255 - channel) * amount)
			.toString(16)
			.padStart(2, "0");
	});
	return `#${channels.join("")}`;
}

type Glyph = { readonly d: string; readonly w: number };

const glyphs: Readonly<Record<number, Glyph>> = {
	32: { d: "", w: 278 },
	45: { d: "M284 312H46V240H284Z", w: 333 },
	46: { d: "M191 104H87V0H191Z", w: 278 },
	48: { d: "M275 709C209 709 149 680 112 631C66 569 43 474 43 343C43 104 123 -23 275 -23C425 -23 507 104 507 337C507 475 485 567 438 631C401 681 342 709 275 709ZM275 631C370 631 417 535 417 345C417 144 371 50 273 50C180 50 133 148 133 342C133 536 180 631 275 631Z", w: 556 },
	49: { d: "M259 505V0H347V709H289C258 600 238 585 102 568V505Z", w: 556 },
	50: { d: "M506 87H133C142 145 174 182 261 233L361 287C460 341 511 414 511 501C511 560 487 615 445 653C403 691 351 709 284 709C194 709 127 677 88 617C63 579 52 535 50 463H138C141 511 147 540 159 563C182 606 228 632 281 632C361 632 421 575 421 499C421 443 388 395 325 359L233 307C85 223 42 156 34 0H506Z", w: 556 },
	51: { d: "M221 325H232L269 326C366 326 416 282 416 197C416 108 361 55 269 55C173 55 126 103 120 206H32C36 149 46 112 63 80C99 12 169 -23 266 -23C412 -23 506 64 506 198C506 288 471 338 386 367C452 393 485 443 485 514C485 636 404 709 269 709C126 709 50 631 47 480H135C136 523 140 547 151 569C171 608 215 632 270 632C348 632 395 586 395 511C395 461 377 431 338 415C314 405 283 401 221 400Z", w: 556 },
	52: { d: "M327 170V0H415V170H520V249H415V709H350L28 263V170ZM327 249H105L327 559Z", w: 556 },
	53: { d: "M476 709H110L57 323H138C179 372 213 389 268 389C363 389 423 324 423 219C423 117 364 55 268 55C191 55 144 94 123 174H35C47 116 57 88 78 62C118 8 190 -23 270 -23C413 -23 513 81 513 231C513 371 420 467 284 467C234 467 194 454 153 424L181 622H476Z", w: 556 },
	54: { d: "M498 524C481 640 405 709 297 709C219 709 149 671 107 608C63 539 43 452 43 323C43 204 61 128 103 65C141 8 203 -23 281 -23C416 -23 513 77 513 216C513 348 423 441 296 441C226 441 171 414 133 362C134 535 190 631 291 631C353 631 396 592 410 524ZM285 363C370 363 423 304 423 209C423 120 363 55 282 55C200 55 138 123 138 214C138 302 198 363 285 363Z", w: 556 },
	55: { d: "M520 709H46V622H429C260 381 191 233 138 0H232C271 227 360 422 520 635Z", w: 556 },
	56: { d: "M391 373C464 417 488 453 488 520C488 631 401 709 275 709C150 709 62 631 62 520C62 454 86 418 158 373C77 334 37 275 37 197C37 67 135 -23 275 -23C415 -23 513 67 513 196C513 275 473 334 391 373ZM275 631C350 631 398 587 398 518C398 452 349 408 275 408C201 408 152 452 152 519C152 587 201 631 275 631ZM275 334C363 334 423 278 423 195C423 111 363 55 273 55C187 55 127 112 127 195C127 278 187 334 275 334Z", w: 556 },
	57: { d: "M53 162C70 46 146 -23 254 -23C332 -23 403 15 444 78C489 147 509 234 509 363C509 482 491 558 449 621C410 678 348 709 270 709C135 709 38 609 38 470C38 338 128 245 256 245C323 245 372 269 418 324C417 151 361 55 260 55C198 55 155 94 141 162ZM269 632C351 632 413 564 413 472C413 385 352 323 266 323C181 323 128 382 128 477C128 567 188 632 269 632Z", w: 556 },
	65: { d: "M474 219 549 0H653L397 729H277L17 0H116L193 219ZM448 297H216L336 629Z", w: 667 },
	68: { d: "M89 0V729H370Q500 729 577 643Q667 543 667 365Q667 186 577 86Q499 0 370 0ZM182 82H354Q461 82 519 155Q574 227 574 364Q574 502 519 574Q461 647 354 647H182Z", w: 722 },
	71: { d: "M709 385H405V303H627V283C627 153 531 59 398 59C324 59 257 86 214 133C166 185 137 272 137 362C137 541 239 659 393 659C504 659 584 602 604 508H699C673 656 561 741 394 741C305 741 233 718 176 671C91 601 44 488 44 357C44 133 181 -23 378 -23C477 -23 555 14 627 93L650 -4H709Z", w: 778 },
	73: { d: "M194 729H100V0H194Z", w: 278 },
	77: { d: "M468 0 673 611V0H761V729H632L420 94L204 729H75V0H163V611L370 0Z", w: 833 },
	79: { d: "M389 741C180 741 38 587 38 359C38 130 179 -23 390 -23C479 -23 557 4 616 54C695 121 742 234 742 353C742 588 603 741 389 741ZM389 659C547 659 649 540 649 355C649 179 544 59 390 59C234 59 131 179 131 359C131 539 234 659 389 659Z", w: 778 },
	80: { d: "M184 309H413C470 309 515 326 554 361C598 401 617 448 617 515C617 652 536 729 392 729H91V0H184ZM184 391V647H378C467 647 520 599 520 519C520 439 467 391 378 391Z", w: 667 },
	82: { d: "M186 314H426C509 314 546 274 546 184L545 119C545 74 553 30 566 0H679V23C644 47 637 73 635 170C634 290 615 326 536 360C618 401 651 450 651 534C651 660 573 729 429 729H93V0H186ZM186 396V647H411C463 647 493 639 516 619C541 598 554 565 554 522C554 435 510 396 411 396Z", w: 722 },
	83: { d: "M596 515H508Q507 578 471 614Q423 663 326 663Q252 663 208 630Q163 595 163 540Q163 494 196 469Q222 448 283 432L465 383Q541 363 580 317Q621 268 621 200Q621 136 583 80Q515 -23 336 -23Q167 -23 90 81Q50 137 48 232H136Q135 166 174 121Q226 59 342 59Q432 59 476 90Q500 106 515 136Q528 163 528 191Q528 233 496 263Q464 291 394 309L212 356Q70 394 70 528Q70 623 136 682Q204 741 329 741Q488 741 557 647Q596 592 596 528Q596 522 596 515Z", w: 667 },
	84: { d: "M601 729H10V649H259V0H352V649H601Z", w: 611 },
	85: { d: "M552 729H645V217Q645 101 560 35Q483 -23 364 -23Q244 -23 168 35Q85 99 85 217V729H178V217Q178 137 231 98Q283 59 364 59Q444 59 497 98Q552 139 552 217Z", w: 722 },
	88: { d: "M391 374 649 0H534L335 304L135 0H22L280 374L38 729H151L338 443L526 729H637Z", w: 667 },
	90: { d: "M581 729L581 645L145 82L583 82L583 0L28 0L28 82L466 647L56 647L56 729Z", w: 611 },
	97: { d: "M535 49C526 47 522 47 517 47C488 47 472 62 472 88V396C472 489 404 539 275 539C199 539 136 517 101 478C77 451 67 421 65 369H149C156 433 194 462 272 462C347 462 389 434 389 384V362C389 327 368 312 302 304C184 289 166 285 134 272C73 247 42 200 42 132C42 37 108 -23 214 -23C280 -23 333 0 392 54C398 1 424 -23 478 -23C495 -23 508 -21 535 -14ZM389 165C389 137 381 120 356 97C322 66 281 50 232 50C167 50 129 81 129 134C129 189 166 217 255 230C343 242 361 246 389 259Z", w: 556 },
	98: { d: "M54 729V0H129V67C169 6 222 -23 295 -23C433 -23 523 90 523 264C523 434 437 539 299 539C227 539 176 512 137 453V729ZM283 461C376 461 436 380 436 255C436 136 374 55 283 55C195 55 137 135 137 258C137 381 195 461 283 461Z", w: 556 },
	99: { d: "M471 348C467 399 456 432 436 461C400 510 337 539 264 539C123 539 31 427 31 253C31 84 121 -23 263 -23C388 -23 467 52 477 180H393C379 96 336 54 265 54C173 54 118 129 118 253C118 384 172 462 263 462C333 462 377 421 387 348Z", w: 500 },
	100: { d: "M495 729H412V458C377 511 321 539 251 539C115 539 26 430 26 263C26 86 113 -23 254 -23C326 -23 376 4 421 69V0H495ZM265 461C355 461 412 381 412 256C412 135 354 55 266 55C174 55 113 136 113 258C113 380 174 461 265 461Z", w: 556 },
	101: { d: "M513 234C513 314 507 362 492 401C458 487 378 539 280 539C134 539 40 427 40 255C40 83 131 -23 278 -23C398 -23 481 45 502 159H418C395 90 348 54 281 54C228 54 183 78 155 122C135 152 128 182 127 234ZM129 302C136 399 195 462 279 462C361 462 424 394 424 308C424 306 424 304 423 302Z", w: 556 },
	102: { d: "M258 524H171V606C171 641 191 659 229 659C236 659 239 659 258 658V727C239 731 228 732 211 732C134 732 88 688 88 613V524H18V456H88V0H171V456H258Z", w: 278 },
	103: { d: "M412 524V448C370 510 319 539 252 539C119 539 29 423 29 253C29 167 52 97 95 47C134 3 190 -23 245 -23C311 -23 357 5 404 71V44C404 -27 395 -70 374 -99C352 -130 309 -148 258 -148C220 -148 186 -138 163 -120C144 -105 136 -91 131 -60H46C55 -159 132 -218 255 -218C333 -218 400 -193 434 -151C474 -103 489 -37 489 86V524ZM261 462C351 462 404 386 404 255C404 130 350 54 262 54C171 54 116 131 116 258C116 384 172 462 261 462Z", w: 556 },
	104: { d: "M70 729V0H153V289C153 396 209 466 295 466C322 466 349 457 369 442C393 425 403 400 403 363V0H486V396C486 484 423 539 321 539C247 539 202 516 153 452V729Z", w: 556 },
	105: { d: "M150 524H67V0H150ZM150 729H66V624H150Z", w: 222 },
	107: { d: "M141 729H58V0H141V204L222 284L399 0H502L288 343L470 524H363L141 302Z", w: 500 },
	108: { d: "M152 729H68V0H152Z", w: 222 },
	109: { d: "M70 524V0H154V329C154 405 209 466 277 466C339 466 374 428 374 361V0H458V329C458 405 513 466 581 466C642 466 678 427 678 361V0H762V393C762 487 708 539 610 539C540 539 498 518 449 459C418 515 376 539 308 539C238 539 192 513 147 450V524Z", w: 833 },
	110: { d: "M70 524V0H154V289C154 396 210 466 296 466C362 466 404 426 404 363V0H487V396C487 483 422 539 321 539C243 539 193 509 147 436V524Z", w: 556 },
	111: { d: "M272 539C125 539 36 434 36 258C36 82 124 -23 273 -23C420 -23 510 82 510 254C510 435 423 539 272 539ZM273 462C367 462 423 385 423 255C423 132 365 54 273 54C180 54 123 131 123 258C123 384 180 462 273 462Z", w: 556 },
	112: { d: "M54 -218H138V55C182 1 231 -23 299 -23C434 -23 523 86 523 253C523 429 437 539 298 539C227 539 170 507 131 445V524H54ZM284 461C376 461 436 380 436 255C436 136 375 55 284 55C196 55 138 135 138 258C138 381 196 461 284 461Z", w: 556 },
	113: { d: "M495 -218L412 -218L412 61Q386 22 357 5Q312 -23 250 -23Q188 -23 136 8Q76 43 49 115Q26 175 26 252Q26 379 86 459Q119 502 171 523Q209 539 254 539Q318 539 371 503Q400 484 421 454L421 524L495 524ZM266 461Q218 461 179 430Q113 377 113 258Q113 173 151 116Q170 87 203 70Q232 55 266 55Q338 55 376 116Q412 173 412 255Q412 344 376 400Q337 461 266 461Z", w: 556 },
	114: { d: "M69 524V0H153V272C153 347 172 396 212 425C238 444 263 450 321 451V536C307 538 300 539 289 539C235 539 194 507 146 429V524Z", w: 333 },
	115: { d: "M438 378C437 481 369 539 248 539C126 539 47 476 47 379C47 297 89 258 213 228L291 209C349 195 372 174 372 136C372 87 323 54 250 54C205 54 167 67 146 89C133 104 127 119 122 156H34C38 35 106 -23 243 -23C375 -23 459 42 459 143C459 221 415 264 311 289L231 308C163 324 134 346 134 383C134 431 177 462 245 462C312 462 348 433 350 378Z", w: 500 },
	116: { d: "M254 524H168V668H85V524H14V456H85V60C85 7 121 -23 186 -23C206 -23 226 -21 254 -16V54C243 51 230 50 214 50C178 50 168 60 168 97V456H254Z", w: 278 },
	117: { d: "M482 0V524H399V227C399 120 343 50 256 50C190 50 148 90 148 153V524H65V120C65 33 130 -23 232 -23C309 -23 358 4 407 73V0Z", w: 556 },
	118: { d: "M285 0 486 524H392L244 99L104 524H10L194 0Z", w: 500 },
	119: { d: "M554 0 708 524H614L510 116L407 524H305L205 116L98 524H6L158 0H252L353 411L459 0Z", w: 722 },
	120: { d: "M292 271 468 524H374L248 334L122 524H27L202 267L17 0H112L245 201L376 0H473Z", w: 500 },
	121: { d: "M388 524 243 116 109 524H20L197 -2L165 -85C152 -122 133 -136 98 -136C86 -136 72 -134 54 -130V-205C71 -214 88 -218 110 -218C137 -218 166 -209 188 -193C214 -174 229 -152 245 -110L478 524Z", w: 500 },
	122: { d: "M443 524H52V451H344L31 75V0H457V73H132L443 450Z", w: 500 },
	177: { d: "M534 416H327V623H257V416H50V346H257V139H327V346H534ZM534 59H50V-11H534Z", w: 584 },
	215: { d: "M438 427 291 281 145 426 96 377 242 231 95 84 145 35 291 181 438 34 488 84 341 231 487 377Z", w: 584 },
};

const CAP = 0.729;
const DESC = 0.22;
const FONT_SIZE = 14;
const SMALL_SIZE = 12;
const MARGIN = 24;
const GAP = 8;
const PLOT_W = 480;
const BAR_H = 18;
const ROW_STEP = 28;
const SWATCH = 14;
const PAD = 2;
const STEP = 10;
const LOG_TICKS = [100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001] as const;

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
const vendorSplit = Math.ceil(vendorKeys.length / 2);
const vendorRows: readonly (readonly Vendor[])[] = [vendorKeys.slice(0, vendorSplit), vendorKeys.slice(vendorSplit)];
const LEGEND_STEP = SWATCH + 8;
const vendorRowWidth = (keys: readonly Vendor[]): number =>
	keys.reduce((sum, vendor) => sum + SWATCH + 6 + measure(vendorNames[vendor], FONT_SIZE) + 20, 0) - 20;

const num = (value: number): number => Math.round(value * 100) / 100;

const esc = (text: string): string =>
	text.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);

const measure = (text: string, size: number): number => {
	let units = 0;
	for (const ch of text) {
		const code = ch.charCodeAt(0);
		units += glyphs[code]?.w ?? 0;
	}
	return (units * size) / 1000;
};

const textNode = (
	text: string,
	x: number,
	y: number,
	size: number,
	fill: string,
	anchor: "start" | "middle" | "end",
	used: Set<number>,
): string => {
	const w = measure(text, size);
	const startX = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
	const rx = num(startX - PAD);
	const ry = num(y - size * CAP - PAD);
	const rw = num(w + PAD * 2);
	const rh = num(size * (CAP + DESC) + PAD * 2);
	const uses: string[] = [];
	let cursor = 0;
	for (const ch of text) {
		const code = ch.charCodeAt(0);
		const glyph = glyphs[code];
		if (glyph === undefined) {
			continue;
		}
		if (glyph.d !== "") {
			used.add(code);
			uses.push(`<use href="#g${code}" x="${cursor}"/>`);
		}
		cursor += glyph.w;
	}
	const scale = size / 1000;
	return `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="${colors.halo}"/><g fill="${fill}" transform="translate(${num(startX)} ${num(y)}) scale(${scale} -${scale})">${uses.join("")}</g>`;
};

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
};

const rows: readonly Row[] = Object.entries(models)
	.map(([model, data]) => {
		const idx = result(model);
		const tok = usage(model);
		const sp = cost(model);
		return {
			cost: sp.ratio,
			costScored: sp.count,
			error: idx.error,
			index: idx.score,
			model,
			scored: idx.count,
			tokens: tok.ratio,
			tokensScored: tok.count,
			vendor: data.vendor,
		};
	})
	.toSorted((a, b) => b.index - a.index || a.model.localeCompare(b.model));

const partialPatterns = (items: readonly { readonly model: string; readonly vendor: Vendor; readonly partial: boolean }[]): string => {
	const modelPatterns = items
		.filter((item) => item.partial)
		.map(
			({ model, vendor }) =>
				`<pattern id="partial-${esc(model)}" width="${hatch.gap}" height="${hatch.gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${hatch.gap}" height="${hatch.gap}" fill="${vendors[vendor]}"/><rect width="${hatch.stroke}" height="${hatch.gap}" fill="${tint(vendors[vendor], 0.55)}"/></pattern>`,
		);
	const legendPattern = `<pattern id="partial-legend" width="${hatch.gap}" height="${hatch.gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${hatch.gap}" height="${hatch.gap}" fill="${colors.muted}"/><rect width="${hatch.stroke}" height="${hatch.gap}" fill="${tint(colors.muted, 0.55)}"/></pattern>`;
	return [...modelPatterns, legendPattern].join("");
};

const glyphDefs = (used: Set<number>): string =>
	[...used]
		.toSorted((a, b) => a - b)
		.map((code) => `<path id="g${code}" d="${glyphs[code]!.d}"/>`)
		.join("");

const renderBarChart = (options: {
	readonly title: string;
	readonly desc: string;
	readonly items: readonly {
		readonly model: string;
		readonly vendor: Vendor;
		readonly value: number;
		readonly error?: number;
		readonly partial: boolean;
		readonly tooltip: string;
		readonly valueText: string;
		readonly errorText?: string;
	}[];
	readonly ceiling: number;
	readonly min?: number;
	readonly scale?: "linear" | "log";
	readonly referenceOne: boolean;
}): string => {
	const { ceiling, desc, items, min = 0, referenceOne, scale = "linear", title } = options;
	const isLog = scale === "log";
	const used = new Set<number>();
	const nameWidth = Math.max(...items.map((item) => measure(item.model, FONT_SIZE)));
	const left = MARGIN + nameWidth + GAP;
	const valueRight = left + PLOT_W + GAP + Math.max(...items.map((item) => measure(item.valueText, FONT_SIZE)));
	const hasError = items.some((item) => item.errorText !== undefined);
	const errorRight = hasError
		? left + PLOT_W + GAP + measure("00.00 ", FONT_SIZE) + Math.max(...items.map((item) => (item.errorText === undefined ? 0 : measure(item.errorText, FONT_SIZE))))
		: valueRight;
	const legendWidth = Math.max(...vendorRows.map(vendorRowWidth), SWATCH + 6 + measure("Uncertain", FONT_SIZE));
	const width = Math.max(errorRight, left + legendWidth) + MARGIN;
	const refHeight = referenceOne ? FONT_SIZE * CAP + GAP : 0;
	const top = MARGIN + refHeight;
	const barsHeight = items.length * ROW_STEP - (ROW_STEP - BAR_H);
	const legendY = top + barsHeight + MARGIN;
	const height = legendY + LEGEND_STEP * 2 + SWATCH + MARGIN;

	const logMin = isLog ? Math.log(min) : 0;
	const logMax = isLog ? Math.log(ceiling) : 0;
	const px = (value: number): number =>
		isLog
			? left + ((Math.log(value) - logMin) / (logMax - logMin)) * PLOT_W
			: left + ((value - min) / (ceiling - min)) * PLOT_W;

	const barNodes: string[] = [];
	const textNodes: string[] = [];

	items.forEach((item, idx) => {
		const y = top + idx * ROW_STEP;
		const fill = item.partial ? `url(#partial-${esc(item.model)})` : vendors[item.vendor];
		const bw = num(Math.max(0, px(item.value) - left));
		let whisker = "";
		if (item.error !== undefined) {
			const x0 = num(px(item.value - item.error));
			const x1 = num(px(item.value + item.error));
			const mid = num(y + BAR_H / 2);
			whisker = `<path d="M${x0} ${mid}H${x1}M${x0} ${mid - 4}v8M${x1} ${mid - 4}v8" fill="none" stroke="${colors.text}" stroke-width="1.5"/>`;
		}
		barNodes.push(
			`<g><title>${esc(item.tooltip)}</title><rect x="${num(left)}" y="${num(y)}" width="${PLOT_W}" height="${BAR_H}" fill="${colors.bar}"/><rect x="${num(left)}" y="${num(y)}" width="${bw}" height="${BAR_H}" fill="${fill}"/>${whisker}</g>`,
		);
		const baseline = y + BAR_H / 2 + (FONT_SIZE * CAP) / 2;
		textNodes.push(textNode(item.model, left - GAP, baseline, FONT_SIZE, colors.text, "end", used));
	});

	items.forEach((item, idx) => {
		const y = top + idx * ROW_STEP;
		const baseline = y + BAR_H / 2 + (FONT_SIZE * CAP) / 2;
		textNodes.push(textNode(item.valueText, hasError ? valueRight : left + PLOT_W + GAP, baseline, FONT_SIZE, colors.text, hasError ? "end" : "start", used));
	});

	if (isLog) {
		const ticks = LOG_TICKS.filter((t) => t <= ceiling && t >= min);
		const taken: Box[] = [];
		const kept = new Set<number>();
		const oneIdx = ticks.indexOf(1);
		const everyOther = ticks.filter((_, i) => (oneIdx < 0 ? i % 2 === 0 : (i - oneIdx) % 2 === 0));
		for (const tick of everyOther.toSorted((a, b) => Number(b === 1) - Number(a === 1))) {
			const label = `${tick}\u00d7`;
			const half = measure(label, SMALL_SIZE) / 2;
			const box: Box = { x0: px(tick) - half - 5, x1: px(tick) + half + 5, y0: 0, y1: 1 };
			if (taken.every((other) => overlap(box, other) === 0)) {
				taken.push(box);
				kept.add(tick);
			}
		}
		const GRID_GAP = 32;
		const gridXs: number[] = [];
		for (const tick of ticks.toSorted((a, b) => Number(b === 1) - Number(a === 1) || Number(kept.has(b)) - Number(kept.has(a)))) {
			const x = px(tick);
			if (tick === 1 || gridXs.every((other) => Math.abs(x - other) >= GRID_GAP)) {
				gridXs.push(x);
				if (tick !== 1) {
					barNodes.unshift(`<path d="M${num(x)} ${num(top - 2)}V${num(top + barsHeight + 2)}" fill="none" stroke="${colors.bar}" stroke-width="1"/>`);
				}
			}
		}
		for (const tick of ticks) {
			if (tick !== 1 && kept.has(tick)) {
				textNodes.push(textNode(`${tick}\u00d7`, px(tick), MARGIN + FONT_SIZE * CAP, SMALL_SIZE, colors.muted, "middle", used));
			}
		}
	}

	if (referenceOne) {
		const x1 = num(px(1));
		barNodes.push(
			`<path d="M${x1} ${num(top - 4)}V${num(top + barsHeight + 4)}" fill="none" stroke="${colors.muted}" stroke-width="1" stroke-dasharray="3 3"/>`,
		);
		textNodes.push(textNode("1\u00d7", px(1), MARGIN + FONT_SIZE * CAP, FONT_SIZE, colors.muted, "middle", used));
	}

	vendorRows.forEach((row, r) => {
		let lx = left;
		const rowY = legendY + r * LEGEND_STEP;
		const rowBaseline = rowY + SWATCH / 2 + (FONT_SIZE * CAP) / 2;
		for (const vendor of row) {
			barNodes.push(`<rect x="${num(lx)}" y="${num(rowY)}" width="${SWATCH}" height="${SWATCH}" fill="${vendors[vendor]}"/>`);
			const label = vendorNames[vendor];
			textNodes.push(textNode(label, lx + SWATCH + 6, rowBaseline, FONT_SIZE, colors.text, "start", used));
			lx += SWATCH + 6 + measure(label, FONT_SIZE) + 20;
		}
	});
	const legendY3 = legendY + LEGEND_STEP * 2;
	const legendBaseline3 = legendY3 + SWATCH / 2 + (FONT_SIZE * CAP) / 2;
	barNodes.push(`<rect x="${num(left)}" y="${num(legendY3)}" width="${SWATCH}" height="${SWATCH}" fill="url(#partial-legend)"/>`);
	textNodes.push(textNode("Uncertain", left + SWATCH + 6, legendBaseline3, FONT_SIZE, colors.text, "start", used));

	if (hasError) {
		items.forEach((item, idx) => {
			if (item.errorText !== undefined) {
				const y = top + idx * ROW_STEP;
				const baseline = y + BAR_H / 2 + (FONT_SIZE * CAP) / 2;
				textNodes.push(textNode(item.errorText, left + PLOT_W + GAP + measure("00.00 ", FONT_SIZE), baseline, FONT_SIZE, colors.muted, "start", used));
			}
		});
	}

	const patterns = partialPatterns(items.map((item) => ({ model: item.model, partial: item.partial, vendor: item.vendor })));
	const vw = num(width);
	const vh = num(height);
	return `<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}"><title>${esc(title)}</title><desc>${esc(desc)}</desc><rect width="100%" height="100%" fill="${colors.halo}"/><defs>${glyphDefs(used)}${patterns}</defs>${barNodes.join("")}${textNodes.join("")}</svg>`;
};

export function index(): string {
	const ceiling = Math.ceil(Math.max(...rows.map((row) => row.index + row.error)) / STEP) * STEP;
	const items = rows.map((row) => ({
		error: row.error,
		errorText: `\u00b1${row.error.toFixed(2)}`,
		model: row.model,
		partial: row.scored * 2 < total,
		tooltip: `${row.model}: ${row.index.toFixed(2)} \u00b1${row.error.toFixed(2)}${row.scored < total ? ` (scored on ${row.scored} of ${total} evaluations)` : ""}`,
		value: row.index,
		valueText: row.index.toFixed(2),
		vendor: row.vendor,
	}));
	const desc = rows
		.map((row) => `${row.model} ${row.index.toFixed(2)} \u00b1${row.error.toFixed(2)}${row.scored < total ? ` (${row.scored} of ${total} evaluations)` : ""}`)
		.join(", ");
	return renderBarChart({ ceiling, desc, items, referenceOne: false, title: "Index by model" });
}

export function tokens(): string {
	const sorted = rows.toSorted((a, b) => a.tokens - b.tokens || a.model.localeCompare(b.model));
	const minRatio = Math.min(...sorted.map((row) => row.tokens));
	const maxRatio = Math.max(...sorted.map((row) => row.tokens));
	const min = LOG_TICKS.find((t) => t <= minRatio) ?? minRatio;
	const ceiling = LOG_TICKS.toReversed().find((t) => t >= maxRatio) ?? maxRatio;
	const items = sorted.map((row) => ({
		model: row.model,
		partial: row.tokensScored * 2 < usageTotal,
		tooltip: `${row.model}: ${row.tokens.toFixed(2)}\u00d7 typical token usage${row.tokensScored < usageTotal ? ` (reported on ${row.tokensScored} of ${usageTotal} benchmarks)` : ""}`,
		value: row.tokens,
		valueText: `${row.tokens.toFixed(2)}\u00d7`,
		vendor: row.vendor,
	}));
	const desc = sorted
		.map((row) => `${row.model} ${row.tokens.toFixed(2)}\u00d7${row.tokensScored < usageTotal ? ` (${row.tokensScored} of ${usageTotal} benchmarks)` : ""}`)
		.join(", ");
	return renderBarChart({ ceiling, desc, items, min, referenceOne: true, scale: "log", title: "Token usage by model, relative to the typical model (1\u00d7)" });
}

export function costs(): string {
	const sorted = rows.toSorted((a, b) => a.cost - b.cost || a.model.localeCompare(b.model));
	const minRatio = Math.min(...sorted.map((row) => row.cost));
	const maxRatio = Math.max(...sorted.map((row) => row.cost));
	const min = LOG_TICKS.find((t) => t <= minRatio) ?? minRatio;
	const ceiling = LOG_TICKS.toReversed().find((t) => t >= maxRatio) ?? maxRatio;
	const items = sorted.map((row) => ({
		model: row.model,
		partial: row.costScored * 2 < costTotal,
		tooltip: `${row.model}: ${row.cost.toFixed(2)}\u00d7 typical cost${row.costScored < costTotal ? ` (reported on ${row.costScored} of ${costTotal} benchmarks)` : ""}`,
		value: row.cost,
		valueText: `${row.cost.toFixed(2)}\u00d7`,
		vendor: row.vendor,
	}));
	const desc = sorted
		.map((row) => `${row.model} ${row.cost.toFixed(2)}\u00d7${row.costScored < costTotal ? ` (${row.costScored} of ${costTotal} benchmarks)` : ""}`)
		.join(", ");
	return renderBarChart({ ceiling, desc, items, min, referenceOne: true, scale: "log", title: "Cost by model, relative to the typical model (1\u00d7)" });
}

type Box = { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number };

const overlap = (a: Box, b: Box): number =>
	Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

const renderScatter = (options: {
	readonly title: string;
	readonly xLabel: string;
	readonly mode: "log" | "sqrt" | "atan-log";
	readonly unitLabel: string;
	readonly ratio: (row: Row) => number;
	readonly partialRatio: (row: Row) => boolean;
	readonly ratioTooltip: (row: Row) => string;
}): string => {
	const { mode, partialRatio, ratio, ratioTooltip, title, unitLabel, xLabel } = options;
	const used = new Set<number>();
	const ratios = rows.map(ratio);
	const maxRatio = Math.max(...ratios);
	const minRatio = Math.min(...ratios);
	const linearMax = Math.ceil(maxRatio / 2) * 2;
	const isLogTicks = mode === "log" || mode === "atan-log";
	const xMax = isLogTicks ? (LOG_TICKS.toReversed().find((t) => t >= maxRatio) ?? maxRatio) : linearMax;
	const xMin = isLogTicks ? (LOG_TICKS.find((t) => t <= minRatio) ?? minRatio) : 0;
	const xTicks =
		isLogTicks
			? LOG_TICKS.filter((t) => t <= xMax && t >= xMin)
			: [
					...Array.from({ length: Math.floor(linearMax / 2) }, (_, i) => linearMax - i * 2),
					...(linearMax >= 1 ? [1] : []),
					0,
				];
	const yMax = Math.ceil(Math.max(...rows.map((row) => row.index)) / STEP) * STEP;
	const yTicks = Array.from({ length: yMax / STEP + 1 }, (_, i) => i * STEP);

	const yTickWidth = Math.max(...yTicks.map((t) => measure(String(t), FONT_SIZE)));
	const left = MARGIN + FONT_SIZE * (CAP + DESC) + GAP + yTickWidth + GAP;
	const top = MARGIN;
	const plotH = 320;
	const bottom = top + plotH;
	const legendWidth = Math.max(...vendorRows.map(vendorRowWidth), SWATCH + 6 + measure("Uncertain", FONT_SIZE) + 20 + SWATCH + 6 + measure("Pareto", FONT_SIZE));
	const width = Math.max(left + PLOT_W + 64, left + legendWidth + MARGIN);
	const tickBaseline = bottom + GAP + FONT_SIZE * CAP;
	const xLabelBaseline = tickBaseline + GAP + FONT_SIZE * CAP;
	const legendY = xLabelBaseline + MARGIN;
	const height = legendY + LEGEND_STEP * 2 + SWATCH + MARGIN;

	const scaleX = (r: number): number =>
		mode === "atan-log" ? Math.atan(Math.log(r)) : mode === "log" ? Math.log(r) : Math.sqrt(r);
	const sMin = scaleX(xMin);
	const sMax = scaleX(xMax);
	const px = (r: number): number => left + ((sMax - scaleX(r)) / (sMax - sMin)) * PLOT_W;
	const py = (score: number): number => bottom - (score / yMax) * plotH;

	const taken: Box[] = [];
	const kept = new Set<number>();
	const oneIdx = xTicks.indexOf(1);
	const everyOtherTicks = xTicks.filter((_, i) => (oneIdx < 0 ? i % 2 === 0 : (i - oneIdx) % 2 === 0));
	for (const tick of everyOtherTicks.toSorted((a, b) => Number(b === 1) - Number(a === 1))) {
		const label = `${tick}\u00d7`;
		const half = measure(label, FONT_SIZE) / 2;
		const box: Box = { x0: px(tick) - half - 6, x1: px(tick) + half + 6, y0: 0, y1: 1 };
		if (taken.every((other) => overlap(box, other) === 0)) {
			taken.push(box);
			kept.add(tick);
		}
	}
	const GRID_GAP = 32;
	const gridXs: number[] = [];
	const gridNodes: string[] = [];
	for (const tick of yTicks) {
		gridNodes.push(`<path d="M${num(left)} ${num(py(tick))}H${num(left + PLOT_W)}" fill="none" stroke="${colors.bar}" stroke-width="1"/>`);
	}
	const gridOrder = xTicks.toSorted((a, b) => Number(b === 1) - Number(a === 1) || Number(kept.has(b)) - Number(kept.has(a)));
	for (const tick of gridOrder) {
		const x = px(tick);
		if (tick === 1 || gridXs.every((other) => Math.abs(x - other) >= GRID_GAP)) {
			gridXs.push(x);
			if (tick !== 1) {
				gridNodes.push(`<path d="M${num(x)} ${top}V${bottom}" fill="none" stroke="${colors.bar}" stroke-width="1"/>`);
			}
		}
	}
	if (1 >= xMin && 1 <= xMax) {
		gridNodes.push(`<path d="M${num(px(1))} ${top}V${bottom}" fill="none" stroke="${colors.muted}" stroke-width="1" stroke-dasharray="3 3"/>`);
	}

	const points = rows.map((row) => ({
		error: row.error,
		uncertain: row.scored * 2 < total || partialRatio(row),
		model: row.model,
		ratio: ratio(row),
		score: row.index,
		scored: row.scored,
		vendor: row.vendor,
		x: px(ratio(row)),
		y: py(row.index),
	}));

	const hull = pareto(points, scaleX);
	if (hull.length > 1) {
		gridNodes.push(
			`<path d="M${hull.map((p) => `${num(p.x)} ${num(p.y)}`).join(" L")}" fill="none" stroke="${colors.pareto}" stroke-width="1.25"/>`,
		);
	}

	const paretoSet = new Set(hull.map((p) => p.model));
	const radius = 5;
	const dotBoxes: Box[] = points.map(({ x, y }) => ({
		x0: x - radius - 1.5,
		x1: x + radius + 1.5,
		y0: y - radius - 1.5,
		y1: y + radius + 1.5,
	}));
	const boxOf = (anchor: "start" | "middle" | "end", text: string, x: number, y: number): Box => {
		const w = measure(text, SMALL_SIZE);
		const start = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
		return { x0: start - PAD, x1: start + w + PAD, y0: y - SMALL_SIZE * CAP - PAD, y1: y + SMALL_SIZE * DESC + PAD };
	};

	const placed: Box[] = [];
	const order = points
		.map((dot, position) => ({ dot, position }))
		.toSorted((a, b) => Number(paretoSet.has(b.dot.model)) - Number(paretoSet.has(a.dot.model)) || b.dot.score - a.dot.score);

	const labelMap = new Map<string, string>();
	const leaderNodes: string[] = [];
	for (const { dot, position } of order) {
		const mid = dot.y + (SMALL_SIZE * CAP) / 2;
		const above = dot.y - radius - 2 - SMALL_SIZE * DESC;
		const below = dot.y + radius + 2 + SMALL_SIZE * CAP;
		const candidates: { readonly anchor: "start" | "middle" | "end"; readonly displaced: boolean; readonly x: number; readonly y: number }[] = [
			{ anchor: "start", displaced: false, x: dot.x + radius + 2.5, y: mid },
			{ anchor: "end", displaced: false, x: dot.x - radius - 2.5, y: mid },
			{ anchor: "middle", displaced: false, x: dot.x, y: above },
			{ anchor: "middle", displaced: false, x: dot.x, y: below },
			{ anchor: "start", displaced: false, x: dot.x + radius + 2, y: above },
			{ anchor: "start", displaced: false, x: dot.x + radius + 2, y: below },
			{ anchor: "end", displaced: false, x: dot.x - radius - 2, y: above },
			{ anchor: "end", displaced: false, x: dot.x - radius - 2, y: below },
		];
		for (const extra of [10, 18, 26, 34, 42]) {
			candidates.push(
				{ anchor: "start", displaced: true, x: dot.x + radius + 2.5 + extra, y: mid },
				{ anchor: "end", displaced: true, x: dot.x - radius - 2.5 - extra, y: mid },
				{ anchor: "middle", displaced: true, x: dot.x, y: above - extra },
				{ anchor: "middle", displaced: true, x: dot.x, y: below + extra },
				{ anchor: "start", displaced: true, x: dot.x + radius + 2, y: above - extra },
				{ anchor: "start", displaced: true, x: dot.x + radius + 2, y: below + extra },
				{ anchor: "end", displaced: true, x: dot.x - radius - 2, y: above - extra },
				{ anchor: "end", displaced: true, x: dot.x - radius - 2, y: below + extra },
			);
		}
		let chosen = candidates[0]!;
		let chosenBox = boxOf(chosen.anchor, dot.model, chosen.x, chosen.y);
		let bestPenalty = Number.POSITIVE_INFINITY;
		for (const option of candidates) {
			const box = boxOf(option.anchor, dot.model, option.x, option.y);
			const outside = box.x0 < left + 1 || box.x1 > width - MARGIN || box.y0 < top + 1 || box.y1 > bottom - 1;
			const onDots = dotBoxes.reduce((sum, other, idx) => (idx === position ? sum : sum + overlap(box, other)), 0);
			const padded: Box = { x0: box.x0 - 2, x1: box.x1 + 2, y0: box.y0 - 1, y1: box.y1 + 1 };
			const onLabels = placed.reduce((sum, other) => sum + overlap(padded, other), 0);
			const lx = Math.max(box.x0, Math.min(dot.x, box.x1));
			const ly = Math.max(box.y0, Math.min(dot.y, box.y1));
			const dist = option.displaced ? Math.hypot(lx - dot.x, ly - dot.y) : 0;
			const penalty = (outside ? 100000 : 0) + onDots * 1000 + onLabels * 100 + dist * 0.5;
			if (penalty < bestPenalty) {
				chosen = option;
				chosenBox = box;
				bestPenalty = penalty;
			}
			if (penalty === 0) {
				break;
			}
		}
		placed.push(chosenBox);
		if (chosen.displaced) {
			const lx = Math.max(chosenBox.x0, Math.min(dot.x, chosenBox.x1));
			const ly = Math.max(chosenBox.y0, Math.min(dot.y, chosenBox.y1));
			leaderNodes.push(`<line x1="${num(dot.x)}" y1="${num(dot.y)}" x2="${num(lx)}" y2="${num(ly)}" stroke="${colors.pareto}" stroke-width="0.9"/>`);
		}
		labelMap.set(dot.model, textNode(dot.model, chosen.x, chosen.y, SMALL_SIZE, colors.text, chosen.anchor, used));
	}

	const labelNodes = rows.map((row) => labelMap.get(row.model)!);
	const dotNodes = points.map((dot) => {
		const fill = dot.uncertain ? `url(#partial-${esc(dot.model)})` : vendors[dot.vendor];
		const row = rows.find((r) => r.model === dot.model)!;
		const tip = `${dot.model}: ${ratioTooltip(row)}, index ${dot.score.toFixed(2)} \u00b1${dot.error.toFixed(2)}${dot.scored < total ? ` (${dot.scored} of ${total} evaluations)` : ""}`;
		return `<g><title>${esc(tip)}</title><circle cx="${num(dot.x)}" cy="${num(dot.y)}" r="${radius}" fill="${fill}" stroke="${colors.halo}" stroke-width="1.5"/></g>`;
	});

	const legendNodes: string[] = [];
	const legendTextNodes: string[] = [];
	vendorRows.forEach((row, r) => {
		let lx = left;
		const rowY = legendY + r * LEGEND_STEP;
		const rowBaseline = rowY + SWATCH / 2 + (FONT_SIZE * CAP) / 2;
		for (const vendor of row) {
			legendNodes.push(`<rect x="${num(lx)}" y="${num(rowY)}" width="${SWATCH}" height="${SWATCH}" fill="${vendors[vendor]}"/>`);
			const label = vendorNames[vendor];
			legendTextNodes.push(textNode(label, lx + SWATCH + 6, rowBaseline, FONT_SIZE, colors.text, "start", used));
			lx += SWATCH + 6 + measure(label, FONT_SIZE) + 20;
		}
	});
	const legendY3 = legendY + LEGEND_STEP * 2;
	const legendBaseline3 = legendY3 + SWATCH / 2 + (FONT_SIZE * CAP) / 2;
	legendNodes.push(`<rect x="${num(left)}" y="${num(legendY3)}" width="${SWATCH}" height="${SWATCH}" fill="url(#partial-legend)"/>`);
	legendTextNodes.push(textNode("Uncertain", left + SWATCH + 6, legendBaseline3, FONT_SIZE, colors.text, "start", used));
	const paretoX = left + SWATCH + 6 + measure("Uncertain", FONT_SIZE) + 20;
	legendNodes.push(`<path d="M${num(paretoX)} ${num(legendY3 + SWATCH / 2)}H${num(paretoX + SWATCH)}" fill="none" stroke="${colors.pareto}" stroke-width="1.25"/>`);
	legendTextNodes.push(textNode("Pareto", paretoX + SWATCH + 6, legendBaseline3, FONT_SIZE, colors.text, "start", used));

	const titleX = MARGIN + (FONT_SIZE * CAP) / 2;
	const yMid = (top + bottom) / 2;
	const axisNodes: string[] = [
		`<g transform="rotate(-90 ${num(titleX)} ${num(yMid)})">${textNode("Index", titleX, yMid + (FONT_SIZE * CAP) / 2, FONT_SIZE, colors.muted, "middle", used)}</g>`,
	];
	for (const tick of yTicks) {
		axisNodes.push(textNode(String(tick), left - GAP, py(tick) + (FONT_SIZE * CAP) / 2, FONT_SIZE, colors.muted, "end", used));
	}

	for (const tick of xTicks) {
		if (kept.has(tick)) {
			axisNodes.push(textNode(`${tick}\u00d7`, px(tick), tickBaseline, FONT_SIZE, colors.muted, "middle", used));
		}
	}
	axisNodes.push(textNode(xLabel, left + PLOT_W / 2, xLabelBaseline, FONT_SIZE, colors.muted, "middle", used));

	const desc = rows
		.map((row) => `${row.model}: ${ratio(row).toFixed(2)}\u00d7 ${unitLabel}, index ${row.index.toFixed(2)}${row.scored * 2 < total || partialRatio(row) ? " (uncertain)" : ""}`)
		.join(", ");
	const patterns = partialPatterns(rows.map((row) => ({ model: row.model, partial: row.scored * 2 < total || partialRatio(row), vendor: row.vendor })));
	const vw = num(width);
	const vh = num(height);
	return `<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 ${vw} ${vh}" width="${vw}" height="${vh}"><title>${esc(title)}</title><desc>${esc(desc)}</desc><rect width="100%" height="100%" fill="${colors.halo}"/><defs>${glyphDefs(used)}${patterns}</defs>${gridNodes.join("")}${leaderNodes.join("")}${labelNodes.join("")}${dotNodes.join("")}${legendNodes.join("")}${axisNodes.join("")}${legendTextNodes.join("")}</svg>`;
};

export function tokensToIndex(): string {
	return renderScatter({
		mode: "log",
		partialRatio: (row) => row.tokensScored * 2 < usageTotal,
		ratio: (row) => row.tokens,
		ratioTooltip: (row) => `${row.tokens.toFixed(2)}\u00d7 typical token usage${row.tokensScored < usageTotal ? ` (${row.tokensScored} of ${usageTotal} benchmarks)` : ""}`,
		title: "Tokens to index",
		unitLabel: "token usage",
		xLabel: "Relative token usage",
	});
}

export function costsToIndex(): string {
	return renderScatter({
		mode: "atan-log",
		partialRatio: (row) => row.costScored * 2 < costTotal,
		ratio: (row) => row.cost,
		ratioTooltip: (row) => `${row.cost.toFixed(2)}\u00d7 typical cost${row.costScored < costTotal ? ` (${row.costScored} of ${costTotal} benchmarks)` : ""}`,
		title: "Costs to index",
		unitLabel: "cost",
		xLabel: "Relative cost",
	});
}
