import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { getLenis } from "../lib/scroll";
import Reveal from "./Reveal";
import { projects } from "../data/projects";

const ease = [0.22, 1, 0.36, 1];
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const rowVariants = {
	hidden: { opacity: 0, y: 32 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
};

const staticVariants = {
	hidden: {},
	visible: {},
};

function WorkRow({ project, index, onOpen }) {
	const reduceMotion = useReducedMotion();

	return (
		<motion.button
			type="button"
			className="work-row"
			data-cursor="VIEW"
			aria-haspopup="dialog"
			aria-label={`Open ${project.title} project details`}
			onClick={(event) => onOpen(index, event.currentTarget)}
			variants={reduceMotion ? staticVariants : rowVariants}
		>
			<span className="work-number">{project.number}</span>

			<span className="work-thumb">
				<img src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" />
			</span>

			<span className="work-info">
				<span className="work-name">{project.title}</span>
				<span className="work-cat">{project.category}</span>
				<span className="work-desc">{project.description}</span>
				<span className="work-tags">
					{project.tools.map((tool) => (
						<span key={tool} className="work-chip">
							{tool}
						</span>
					))}
				</span>
			</span>
		</motion.button>
	);
}

function ProjectModal({ project, onClose, onPrev, onNext }) {
	const reduceMotion = useReducedMotion();
	const cardRef = useRef(null);
	const pressTimer = useRef(null);
	const navTimer = useRef(null);
	const closeTimer = useRef(null);
	const [pressed, setPressed] = useState(null);

	const clearTimers = () => {
		window.clearTimeout(pressTimer.current);
		window.clearTimeout(navTimer.current);
		window.clearTimeout(closeTimer.current);
	};

	const press = (key, action, delay = 130) => {
		window.clearTimeout(pressTimer.current);
		window.clearTimeout(navTimer.current);
		setPressed(key);
		pressTimer.current = window.setTimeout(() => setPressed(null), 160);
		if (action) navTimer.current = window.setTimeout(action, delay);
	};

	useEffect(() => {
		const lenis = getLenis();
		const previousOverflow = document.body.style.overflow;
		lenis?.stop();
		document.body.style.overflow = "hidden";

		const focusTimer = window.setTimeout(() => {
			cardRef.current?.querySelector(".work-modal-close")?.focus({ preventScroll: true });
		}, 30);

		return () => {
			window.clearTimeout(focusTimer);
			clearTimers();
			lenis?.start();
			document.body.style.overflow = previousOverflow;
		};
	}, []);

	useEffect(() => {
		cardRef.current?.scrollTo({ top: 0 });
	}, [project.number]);

	useEffect(() => {
		const onKeyDown = (event) => {
			if (event.key === "Tab") {
				const card = cardRef.current;
				if (!card) return;

				const focusable = Array.from(card.querySelectorAll(FOCUSABLE)).filter(
					(element) => element.offsetParent !== null
				);
				if (!focusable.length) {
					event.preventDefault();
					card.focus();
					return;
				}

				const first = focusable[0];
				const last = focusable[focusable.length - 1];
				const activeElement = document.activeElement;

				if (event.shiftKey && (activeElement === first || !card.contains(activeElement))) {
					event.preventDefault();
					last.focus();
				} else if (!event.shiftKey && (activeElement === last || !card.contains(activeElement))) {
					event.preventDefault();
					first.focus();
				}
				return;
			}

			if (event.repeat) return;

			if (event.key === "Escape") {
				event.preventDefault();
				press("esc", null);
				window.clearTimeout(closeTimer.current);
				closeTimer.current = window.setTimeout(onClose, reduceMotion ? 0 : 90);
			} else if (event.key === "ArrowLeft") {
				event.preventDefault();
				press("prev", onPrev);
			} else if (event.key === "ArrowRight") {
				event.preventDefault();
				press("next", onNext);
			}
		};

		window.addEventListener("keydown", onKeyDown, true);
		return () => window.removeEventListener("keydown", onKeyDown, true);
	}, [onClose, onNext, onPrev, reduceMotion]);

	const modalTransition = { duration: reduceMotion ? 0 : 0.2, ease };

	return (
		<motion.div
			className="work-modal"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={{ duration: reduceMotion ? 0 : 0.2 }}
			onClick={onClose}
		>
			<motion.div
				ref={cardRef}
				className="work-modal-card"
				role="dialog"
				aria-modal="true"
				aria-labelledby="work-modal-title"
				aria-describedby="work-modal-desc"
				tabIndex={-1}
				onClick={(event) => event.stopPropagation()}
				initial={
					reduceMotion
						? false
						: { y: 24, opacity: 0, boxShadow: "0 0 0 rgba(240, 90, 58, 0)" }
				}
				animate={{ y: 0, opacity: 1, boxShadow: "0 14px 0 rgba(240, 90, 58, 1)" }}
				exit={
					reduceMotion
						? { opacity: 0 }
						: { y: 24, opacity: 0, boxShadow: "0 0 0 rgba(240, 90, 58, 0)" }
				}
				transition={modalTransition}
			>
				<header className="work-modal-head">
					<div className="work-modal-heading">
						<span className="work-modal-number">{project.number}</span>
						<h2 className="work-modal-title" id="work-modal-title">
							{project.title}
						</h2>
					</div>
					<button
						type="button"
						className={`work-modal-close${pressed === "esc" ? " is-pressed" : ""}`}
						data-cursor="CLOSE"
						aria-label="Close project"
						onClick={onClose}
					>
						ESC <span aria-hidden="true">✕</span>
					</button>
				</header>

				<div className="work-modal-image">
					<img src={project.image} alt={project.imageAlt} decoding="async" />
				</div>

				<div className="work-modal-grid">
					<div className="work-modal-meta">
						<p className="work-modal-cat">CATEGORY — {project.category}</p>
						<div className="work-modal-chips">
							{project.tools.map((tool) => (
								<span key={tool} className="work-chip">
									{tool}
								</span>
							))}
						</div>
						{project.liveUrl ? (
							<a
								className="work-modal-live"
								href={project.liveUrl}
								target="_blank"
								rel="noopener noreferrer"
							>
								LIVE SITE <span aria-hidden="true">↗</span>
							</a>
						) : null}
					</div>
					<p className="work-modal-desc" id="work-modal-desc">
						{project.description}
					</p>
				</div>

				<footer className="work-modal-foot">
					<button
						type="button"
						className={`work-modal-nav${pressed === "prev" ? " is-pressed" : ""}`}
						aria-label="Previous project"
						onClick={onPrev}
					>
						← PREV
					</button>
					<span className="work-modal-hint">use ← → keys to browse</span>
					<button
						type="button"
						className={`work-modal-nav${pressed === "next" ? " is-pressed" : ""}`}
						aria-label="Next project"
						onClick={onNext}
					>
						NEXT →
					</button>
				</footer>
			</motion.div>
		</motion.div>
	);
}

export default function SelectedWork() {
	const [activeIndex, setActiveIndex] = useState(null);
	const openerRef = useRef(null);
	const reduceMotion = useReducedMotion();

	const openProject = useCallback((index, opener) => {
		openerRef.current = opener;
		setActiveIndex(index);
	}, []);

	const closeProject = useCallback(() => setActiveIndex(null), []);

	const previousProject = useCallback(() => {
		setActiveIndex((index) =>
			index === null ? index : (index + projects.length - 1) % projects.length
		);
	}, []);

	const nextProject = useCallback(() => {
		setActiveIndex((index) => (index === null ? index : (index + 1) % projects.length));
	}, []);

	const activeProject = activeIndex === null ? null : projects[activeIndex];

	const listVariants = reduceMotion
		? staticVariants
		: {
				hidden: {},
				visible: { transition: { staggerChildren: 0.08 } },
			};

	return (
		<section className="section work" id="work" aria-labelledby="work-title">
			<div className="container">
				<header className="work-head">
					<Reveal>
						<h2 className="work-title" id="work-title">
							SELECTED WORK
						</h2>
					</Reveal>
					<Reveal delay={0.12}>
						<span className="work-tagline">things I designed + built</span>
					</Reveal>
				</header>

				<motion.div
					className="work-list"
					initial={reduceMotion ? false : "hidden"}
					whileInView="visible"
					viewport={{ once: true, amount: 0.08 }}
					variants={listVariants}
				>
					{projects.map((project, index) => (
						<WorkRow
							key={project.number}
							project={project}
							index={index}
							onOpen={openProject}
						/>
					))}
				</motion.div>
			</div>

			<AnimatePresence
				onExitComplete={() => openerRef.current?.focus({ preventScroll: true })}
			>
				{activeProject && (
					<ProjectModal
						project={activeProject}
						onClose={closeProject}
						onPrev={previousProject}
						onNext={nextProject}
					/>
				)}
			</AnimatePresence>
		</section>
	);
}
