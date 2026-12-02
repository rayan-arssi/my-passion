import { useCallback, useEffect, useRef, useState } from "react";
import { getLenis } from "../lib/scroll";

const THEME = "dark";

const TARGETS = {
	design: "posters",
	code: "work",
	tools: "skills",
	hire: "contact",
};

const CONTACT_EMAIL = "r.arssi@outlook.com";

const NAME_ROWS = [
	["R", "A", "Y", "A", "N"],
	["A", "R", "S", "S", "I"],
];

const SKILLS = [
	{
		id: "design",
		label: "DESIGN",
		variant: "coral",
		action: "design",
		aria: "Design — scroll to the poster wall section",
	},
	{
		id: "code",
		label: "CODE",
		variant: "blue",
		action: "code",
		aria: "Code — scroll to the selected work section",
	},
	{
		id: "tools",
		label: "TOOLS",
		variant: "lime",
		action: "tools",
		aria: "Tools — scroll to the toolbox section",
	},
];

/* Decorative desk keys: [label, size, x%, y%, rotation, accent?, physical match?] */
const DECO_KEYS = [
	{ id: "deco-esc", label: "Esc", size: "normal", x: 0.5, y: 10, rot: -8, match: ["Escape"] },
	{ id: "deco-tab", label: "Tab", size: "wide", x: 8, y: 11.5, rot: 6, match: ["Tab"] },
	{ id: "deco-hash", label: "#", size: "normal", x: 25, y: 3.5, rot: -5, accent: "blue", match: ["#", "3"] },
	{ id: "deco-blank-1", label: "", size: "normal", x: 94, y: 10.5, rot: 9 },
	{ id: "deco-up", label: "↑", size: "normal", x: -1, y: 90, rot: 5, match: ["ArrowUp"] },
	{ id: "deco-zzz", label: "Zzz", size: "normal", x: 99.5, y: 89, rot: -7 },
	{ id: "deco-ctrl", label: "Ctrl", size: "normal", x: 3, y: 90, rot: -6, match: ["Control"] },
	{ id: "deco-end", label: "End", size: "wide", x: 30, y: 91, rot: 4, match: ["End"] },
	{ id: "deco-down", label: "↓", size: "normal", x: 68, y: 89, rot: -4, match: ["ArrowDown"] },
	{ id: "deco-questions", label: "?!", size: "normal", x: 90, y: 91, rot: 7, accent: "coral" },
	{ id: "deco-shift", label: "Shift", size: "wide", x: -1, y: 30, rot: -9, match: ["Shift"] },
	{ id: "deco-left", label: "←", size: "normal", x: 8, y: 46, rot: 7, match: ["ArrowLeft"] },
	{ id: "deco-caps", label: "Caps", size: "wide", x: -1, y: 61, rot: -5, match: ["CapsLock"] },
	{ id: "deco-cmd", label: "⌘", size: "big", x: 6, y: 76, rot: 10, match: ["Meta"] },
	{ id: "deco-del", label: "Del", size: "normal", x: 95, y: 22, rot: -4, match: ["Delete", "Backspace"] },
	{ id: "deco-code", label: "</>", size: "tall", x: 84, y: 28, rot: 8 },
	{ id: "deco-right", label: "→", size: "normal", x: 88, y: 47, rot: -7, match: ["ArrowRight"] },
	{ id: "deco-star", label: "★", size: "big", x: 99.5, y: 68, rot: 12, accent: "lime" },
	{ id: "deco-blank-2", label: "", size: "normal", x: 84, y: 63, rot: -6 },
];

const DECO_KEY_MAP = DECO_KEYS.reduce((acc, key) => {
	for (const match of key.match || []) (acc[match] ||= []).push(key.id);
	return acc;
}, {});

const letterRows = NAME_ROWS.map((chars, rowIndex) =>
	chars.map((char, colIndex) => ({
		id: `key-${rowIndex}-${colIndex}`,
		char,
		letter: char.toLowerCase(),
		aria: `Key ${char}`,
	})),
);

const LETTER_KEY_IDS = letterRows.flat().reduce((acc, key) => {
	(acc[key.letter] ||= []).push(key.id);
	return acc;
}, {});

const INTRO_ORDER = [...letterRows[0], ...letterRows[1]].map((key) => key.id);
const SKILL_IDS = SKILLS.map((key) => key.id);

export default function Hero() {
	const [pressed, setPressed] = useState(() => new Set());
	const [showEgg, setShowEgg] = useState(false);
	const heroRef = useRef(null);
	const decoCount = useRef(0);
	const timers = useRef([]);

	const setKeys = useCallback((ids, down) => {
		setPressed((prev) => {
			const next = new Set(prev);
			for (const id of ids) {
				if (down) next.add(id);
				else next.delete(id);
			}
			return next;
		});
	}, []);

	const flash = useCallback(
		(ids, ms = 130) => {
			setKeys(ids, true);
			timers.current.push(window.setTimeout(() => setKeys(ids, false), ms));
		},
		[setKeys],
	);

	const scrollToTarget = useCallback((id) => {
		const el = document.getElementById(id);
		if (!el) return;
		const lenis = getLenis();
		if (lenis) lenis.scrollTo(el, { duration: 1.1 });
		else el.scrollIntoView({ behavior: "smooth", block: "start" });
	}, []);

	const hire = useCallback(() => {
		if (document.getElementById(TARGETS.hire)) scrollToTarget(TARGETS.hire);
		else window.location.href = `mailto:${CONTACT_EMAIL}`;
	}, [scrollToTarget]);

	const activate = useCallback(
		(key) => {
			flash([key.id]);
			if (key.action === "hire") hire();
			else if (key.action) scrollToTarget(TARGETS[key.action]);
		},
		[flash, hire, scrollToTarget],
	);

	const pressDeco = useCallback(
		(id) => {
			flash([id], 140);
			decoCount.current += 1;
			if (decoCount.current >= 10) {
				decoCount.current = 0;
				setShowEgg(true);
			}
		},
		[flash],
	);

	useEffect(() => {
		const isTyping = (el) =>
			!!el &&
			(el.tagName === "INPUT" ||
				el.tagName === "TEXTAREA" ||
				el.isContentEditable ||
				!!el.closest?.("input, textarea, [contenteditable='true']"));

		const onKeyDown = (e) => {
			if (isTyping(e.target)) return;

			const rect = heroRef.current?.getBoundingClientRect();
			if (!rect || rect.bottom <= 0 || rect.top >= window.innerHeight) return;

			const key = e.key;
			const decoIds = DECO_KEY_MAP[key];
			if (decoIds) {
				if (!e.repeat) setKeys(decoIds, true);
				return;
			}

			if (e.metaKey || e.ctrlKey || e.altKey) return;

			const target = e.target instanceof Element ? e.target : null;
			const otherControl = target?.closest(
				"button, a, input, textarea, select, [role='button']",
			);

			if (key === " " || key === "Enter") {
				if (e.repeat) return;
				/* Let focused controls (including hero keys) activate natively. */
				if (otherControl) return;
				if (key === " ") {
					e.preventDefault();
					setKeys(["space"], true);
				} else {
					setKeys(["enter"], true);
					hire();
				}
				return;
			}

			const ids = LETTER_KEY_IDS[key.toLowerCase()];
			if (ids) {
				if (e.repeat) return;
				setKeys(ids, true);
			}
		};

		const onKeyUp = (e) => {
			if (isTyping(e.target)) return;

			const decoIds = DECO_KEY_MAP[e.key];
			if (decoIds) {
				setKeys(decoIds, false);
				return;
			}

			if (e.key === " ") {
				setKeys(["space"], false);
				return;
			}
			if (e.key === "Enter") {
				setKeys(["enter"], false);
				return;
			}
			const ids = LETTER_KEY_IDS[e.key.toLowerCase()];
			if (ids) setKeys(ids, false);
		};

		window.addEventListener("keydown", onKeyDown);
		window.addEventListener("keyup", onKeyUp);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("keyup", onKeyUp);
		};
	}, [hire, setKeys]);

	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		const seq = [];
		INTRO_ORDER.forEach((id, i) => {
			seq.push(window.setTimeout(() => flash([id], 120), i * 90));
		});

		const skillAt = INTRO_ORDER.length * 90 + 70;
		seq.push(window.setTimeout(() => flash(SKILL_IDS, 170), skillAt));
		seq.push(window.setTimeout(() => flash(["space"], 150), skillAt + 210));

		timers.current.push(...seq);
		return () => {
			seq.forEach((t) => window.clearTimeout(t));
			setKeys([...INTRO_ORDER, ...SKILL_IDS, "space"], false);
		};
	}, [flash, setKeys]);

	useEffect(
		() => () => {
			timers.current.forEach((t) => window.clearTimeout(t));
		},
		[],
	);

	return (
		<section className="kbd-hero" id="top" data-theme={THEME} ref={heroRef}>
			<h1 className="kbd-sr-only">
				Rayan Arssi, digital designer and web and frontend developer
			</h1>

			<p className="kbd-topline">Rayan Arssi · Designer + Developer</p>

			<div className="kbd-deco-layer" aria-hidden="true">
				{DECO_KEYS.map((key, i) => (
					<div
						key={key.id}
						aria-hidden="true"
						className={`kbd-deco kbd-deco--${key.size}${key.accent ? ` kbd-deco--${key.accent}` : ""}`}
						style={{
							left: `${key.x}%`,
							top: `${key.y}%`,
							"--deco-rot": `${key.rot}deg`,
							"--deco-dur": `${6 + (i % 4)}s`,
							"--deco-delay": `${-((i * 0.7) % 5)}s`,
							"--deco-float": `${4 + (i % 3)}px`,
						}}
						onClick={() => pressDeco(key.id)}
					>
						<div className="kbd-deco__float">
							<div
								className={`kbd-key kbd-key--deco${pressed.has(key.id) ? " is-pressed" : ""}`}
							>
								<span
									className={`kbd-key__face${[...key.label].length <= 2 ? " kbd-key__face--glyph" : ""}`}
								>
									{key.label}
								</span>
							</div>
						</div>
					</div>
				))}
			</div>

			<div className="kbd-frame" role="group" aria-label="Portfolio keyboard">
				{letterRows.map((row, rowIndex) => (
					<div
						key={`row-${rowIndex}`}
						className={`kbd-row${rowIndex === 1 ? " kbd-row--offset" : ""}`}
					>
						{row.map((key) => (
							<button
								key={key.id}
								type="button"
								className={`kbd-key kbd-key--letter${pressed.has(key.id) ? " is-pressed" : ""}`}
								aria-label={key.aria}
								onClick={() => flash([key.id])}
							>
								<span className="kbd-key__face">{key.char}</span>
							</button>
						))}
					</div>
				))}

				<div className="kbd-row kbd-row--wide">
					{SKILLS.map((key) => (
						<button
							key={key.id}
							type="button"
							className={`kbd-key kbd-key--wide kbd-key--skill kbd-key--${key.variant}${pressed.has(key.id) ? " is-pressed" : ""}`}
							aria-label={key.aria}
							onClick={() => activate(key)}
						>
							<span className="kbd-key__face">{key.label}</span>
						</button>
					))}
				</div>

				<div className="kbd-row kbd-row--wide">
					<button
						type="button"
						className={`kbd-key kbd-key--wide kbd-key--space${pressed.has("space") ? " is-pressed" : ""}`}
						aria-label="Spacebar — I make it move"
						onClick={() => flash(["space"])}
					>
						<span className="kbd-key__face">I make it move.</span>
					</button>

					<button
						type="button"
						className={`kbd-key kbd-key--wide kbd-key--enter kbd-key--coral${pressed.has("enter") ? " is-pressed" : ""}`}
						aria-label="Hire me — go to the contact section"
						onClick={() => activate({ id: "enter", action: "hire" })}
					>
						<span className="kbd-key__face">Hire me ↵</span>
					</button>
				</div>
			</div>

			<p className="kbd-hint">
				Type on your keyboard and the keys press down.
			</p>

			{showEgg && (
				<p className="kbd-egg" role="status">
					Told you. Nothing happens.
				</p>
			)}
		</section>
	);
}
