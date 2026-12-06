import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { getLenis } from '../lib/scroll';
import Reveal from './Reveal';
import { POSTER_CATEGORIES, posters } from '../data/posters';

const ease = [0.22, 1, 0.36, 1];
const TILTS = [-2, 1.5, -1];
const SWIPE_THRESHOLD = 50;

const FILTER_IDS = new Set(
	POSTER_CATEGORIES.filter((category) => category.id !== 'all').map(
		(category) => category.id,
	),
);

const categoryTotals = posters.reduce((totals, poster) => {
	poster.categories.forEach((category) => {
		totals[category] = (totals[category] || 0) + 1;
	});
	return totals;
}, {});

const filters = POSTER_CATEGORIES.map((category) => ({
	...category,
	count: category.id === 'all' ? posters.length : categoryTotals[category.id] || 0,
})).filter((category) => category.id === 'all' || category.count > 0);

const filterFromHash = () => {
	if (typeof window === 'undefined') return 'all';
	const hash = window.location.hash.replace('#', '');
	return FILTER_IDS.has(hash) ? hash : 'all';
};

const slideVariants = {
	enter: (direction) => ({ opacity: 0, x: direction * 48, rotate: -2 }),
	center: { opacity: 1, x: 0, rotate: -2 },
	exit: (direction) => ({ opacity: 0, x: direction * -48, rotate: -2 }),
};

function Lightbox({
	poster,
	index,
	direction,
	list,
	onClose,
	onPrev,
	onNext,
	triggerRef,
}) {
	const dialogRef = useRef(null);
	const pressTimer = useRef(null);
	const touchX = useRef(null);
	const [pressed, setPressed] = useState(null);
	const reduceMotion = useReducedMotion();
	const total = list.length;

	const flash = useCallback((key) => {
		setPressed(key);
		window.clearTimeout(pressTimer.current);
		pressTimer.current = window.setTimeout(() => setPressed(null), 160);
	}, []);

	useEffect(() => {
		const lenis = getLenis();
		const previousOverflow = document.body.style.overflow;
		lenis?.stop();
		document.body.style.overflow = 'hidden';
		dialogRef.current?.focus({ preventScroll: true });

		const getFocusable = () => {
			if (!dialogRef.current) return [];
			return [
				...dialogRef.current.querySelectorAll(
					'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
				),
			];
		};

		const onKey = (event) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				flash('esc');
				onClose();
				return;
			}

			if (event.key === 'ArrowLeft') {
				event.preventDefault();
				flash('prev');
				onPrev();
				return;
			}

			if (event.key === 'ArrowRight') {
				event.preventDefault();
				flash('next');
				onNext();
				return;
			}

			if (event.key === 'Tab') {
				const focusable = getFocusable();
				if (!focusable.length) return;
				const first = focusable[0];
				const last = focusable[focusable.length - 1];
				const active = document.activeElement;
				const inside = focusable.includes(active);

				if (event.shiftKey) {
					if (!inside || active === first) {
						event.preventDefault();
						last.focus();
					}
				} else if (!inside || active === last) {
					event.preventDefault();
					first.focus();
				}
			}
		};

		window.addEventListener('keydown', onKey);

		return () => {
			window.removeEventListener('keydown', onKey);
			window.clearTimeout(pressTimer.current);
			lenis?.start();
			document.body.style.overflow = previousOverflow;
			triggerRef?.current?.focus?.({ preventScroll: true });
		};
	}, [flash, onClose, onNext, onPrev, triggerRef]);

	useEffect(() => {
		const neighbours = [
			list[(index - 1 + total) % total],
			list[(index + 1) % total],
		];

		neighbours.forEach((neighbour) => {
			if (!neighbour) return;
			const image = new Image();
			image.src = neighbour.image;
		});
	}, [index, total, list]);

	const handleTouchStart = (event) => {
		touchX.current = event.changedTouches[0]?.clientX ?? null;
	};

	const handleTouchEnd = (event) => {
		if (touchX.current === null) return;
		const delta = event.changedTouches[0]?.clientX - touchX.current;
		touchX.current = null;
		if (Math.abs(delta) < SWIPE_THRESHOLD) return;
		if (delta < 0) onNext();
		else onPrev();
	};

	return (
		<motion.div
			ref={dialogRef}
			className="pwall-lightbox"
			role="dialog"
			aria-modal="true"
			aria-label={`${poster.tag} poster, ${poster.id}, ${index + 1} of ${total}`}
			tabIndex={-1}
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={{ duration: reduceMotion ? 0 : 0.2, ease }}
			onClick={onClose}
		>
			<div
				className="pwall-lightbox-stage"
				onClick={(event) => event.stopPropagation()}
				onTouchStart={handleTouchStart}
				onTouchEnd={handleTouchEnd}
			>
				<AnimatePresence initial={false} custom={direction}>
					<motion.div
						key={poster.id}
						className="pwall-lightbox-poster"
						custom={direction}
						variants={slideVariants}
						initial="enter"
						animate="center"
						exit="exit"
						transition={{ duration: reduceMotion ? 0 : 0.2, ease }}
					>
						<img
							src={poster.image}
							alt={poster.alt}
							width={poster.width}
							height={poster.height}
						/>
						<span className="pwall-tag pwall-tag--lightbox" aria-hidden="true">
							{poster.tag}
						</span>
					</motion.div>
				</AnimatePresence>
			</div>

			<div
				className="pwall-lightbox-controls"
				onClick={(event) => event.stopPropagation()}
			>
				<div className="pwall-lightbox-pill">
					<button
						type="button"
						className={`pwall-lb-key pwall-lb-key--esc${
							pressed === 'esc' ? ' is-pressed' : ''
						}`}
						onClick={onClose}
						aria-label="Close lightbox"
					>
						ESC <span aria-hidden="true">✕</span>
					</button>

					<span className="pwall-lb-count" aria-live="polite">
						{poster.id} / {total}
					</span>

					<button
						type="button"
						className={`pwall-lb-key pwall-lb-key--prev${
							pressed === 'prev' ? ' is-pressed' : ''
						}`}
						onClick={onPrev}
						aria-label="Previous poster"
					>
						←
					</button>

					<button
						type="button"
						className={`pwall-lb-key pwall-lb-key--next${
							pressed === 'next' ? ' is-pressed' : ''
						}`}
						onClick={onNext}
						aria-label="Next poster"
					>
						→
					</button>
				</div>

				<p className="pwall-lb-hint">use ← → to browse, esc to close</p>
			</div>
		</motion.div>
	);
}

export default function PosterWall() {
	const [activeFilter, setActiveFilter] = useState(filterFromHash);
	const [openId, setOpenId] = useState(null);
	const [direction, setDirection] = useState(1);
	const triggerRef = useRef(null);
	const reduceMotion = useReducedMotion();

	const visiblePosters = useMemo(
		() =>
			activeFilter === 'all'
				? posters
				: posters.filter((poster) => poster.categories.includes(activeFilter)),
		[activeFilter],
	);

	const openIndex = openId
		? visiblePosters.findIndex((poster) => poster.id === openId)
		: -1;
	const openPoster = openIndex >= 0 ? visiblePosters[openIndex] : null;
	const visibleCount = visiblePosters.length;
	const activeLabel =
		POSTER_CATEGORIES.find((category) => category.id === activeFilter)?.label ?? 'ALL';

	useEffect(() => {
		const onHashChange = () => setActiveFilter(filterFromHash());
		window.addEventListener('hashchange', onHashChange);
		return () => window.removeEventListener('hashchange', onHashChange);
	}, []);

	useEffect(() => {
		const current = window.location.hash.replace('#', '');

		if (activeFilter === 'all') {
			if (FILTER_IDS.has(current)) {
				window.history.replaceState(
					null,
					'',
					`${window.location.pathname}${window.location.search}`,
				);
			}
			return;
		}

		if (current !== activeFilter) {
			window.history.replaceState(null, '', `#${activeFilter}`);
		}
	}, [activeFilter]);

	const openPosterAt = (poster, event) => {
		triggerRef.current = event.currentTarget;
		setDirection(1);
		setOpenId(poster.id);
	};

	const close = useCallback(() => setOpenId(null), []);

	const prev = useCallback(() => {
		setDirection(-1);
		setOpenId((currentId) => {
			const current = visiblePosters.findIndex((poster) => poster.id === currentId);
			if (current === -1) return currentId;
			const nextIndex = (current - 1 + visiblePosters.length) % visiblePosters.length;
			return visiblePosters[nextIndex].id;
		});
	}, [visiblePosters]);

	const next = useCallback(() => {
		setDirection(1);
		setOpenId((currentId) => {
			const current = visiblePosters.findIndex((poster) => poster.id === currentId);
			if (current === -1) return currentId;
			const nextIndex = (current + 1) % visiblePosters.length;
			return visiblePosters[nextIndex].id;
		});
	}, [visiblePosters]);

	return (
		<section className="section pwall" id="posters" aria-labelledby="pwall-title">
			<div className="container">
				<header className="pwall-head">
					<Reveal>
						<h2 className="pwall-title" id="pwall-title">
							POSTER WALL
						</h2>
					</Reveal>

					<Reveal delay={0.12} className="pwall-head-meta">
						<span
							className="pwall-count"
							aria-label={`${visibleCount} ${
								visibleCount === 1 ? 'poster' : 'posters'
							}`}
						>
							{visibleCount}
						</span>
						<span className="pwall-tagline">
							just the design side — UI, visuals, explorations
						</span>
					</Reveal>
				</header>

				<div
					className="pwall-filters"
					role="group"
					aria-label="Filter posters by category"
				>
					{filters.map((category) => {
						const active = activeFilter === category.id;
						return (
							<button
								key={category.id}
								type="button"
								className={`pwall-filter${active ? ' is-active' : ''}`}
								aria-pressed={active}
								onClick={() => setActiveFilter(category.id)}
							>
								{category.label}
								<span className="pwall-filter-count">({category.count})</span>
							</button>
						);
					})}
				</div>

				<p className="pwall-sr-only" aria-live="polite">
					{visibleCount} {visibleCount === 1 ? 'poster' : 'posters'} shown
					{activeFilter === 'all' ? '' : ` in ${activeLabel}`}.
				</p>

				<div className="pwall-grid">
					<AnimatePresence mode={reduceMotion ? 'sync' : 'popLayout'}>
						{visiblePosters.map((poster, i) => {
							const tilt = TILTS[i % TILTS.length];

							return (
								<motion.div
									key={poster.id}
									layout={!reduceMotion}
									className="pwall-cell"
									initial={
										reduceMotion ? false : { opacity: 0, scale: 0.94, y: 24 }
									}
									whileInView={{ opacity: 1, scale: 1, y: 0 }}
									viewport={{ once: true, margin: '-6% 0px' }}
									exit={
										reduceMotion
											? { opacity: 0 }
											: {
													opacity: 0,
													scale: 0.94,
													transition: { duration: 0.2, ease },
												}
									}
									transition={{
										duration: reduceMotion ? 0 : 0.5,
										ease,
										delay: reduceMotion ? 0 : Math.min(i, 6) * 0.06,
										layout: { duration: reduceMotion ? 0 : 0.25, ease },
									}}
								>
									<button
										type="button"
										className="pwall-tile"
										style={{ '--tilt': `${tilt}deg` }}
										onClick={(event) => openPosterAt(poster, event)}
										aria-label={`Open ${poster.tag} poster (${poster.id})`}
									>
										<span className="pwall-tile-frame">
											<img
												src={poster.image}
												alt={poster.alt}
												width={poster.width}
												height={poster.height}
												loading="lazy"
												decoding="async"
											/>
										</span>
										<span className="pwall-tag" aria-hidden="true">
											{poster.tag}
										</span>
										<span className="pwall-num" aria-hidden="true">
											{poster.id}
										</span>
									</button>
								</motion.div>
							);
						})}
					</AnimatePresence>
				</div>
			</div>

			<AnimatePresence>
				{openPoster && (
					<Lightbox
						poster={openPoster}
						index={openIndex}
						direction={direction}
						list={visiblePosters}
						onClose={close}
						onPrev={prev}
						onNext={next}
						triggerRef={triggerRef}
					/>
				)}
			</AnimatePresence>
		</section>
	);
}
