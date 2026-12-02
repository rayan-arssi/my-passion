import { useEffect, useRef, useState } from "react";
import {
	motion,
	useMotionValue,
	useReducedMotion,
	useScroll,
	useSpring,
	useTransform,
} from "framer-motion";
import Reveal from "./Reveal";
import { scrollToId } from "../lib/scroll";
import { ABOUT } from "../data/about";
import aboutPhoto from "../images/me_portrait.jpeg";

const ease = [0.22, 1, 0.36, 1];
const LAST_DONE_INDEX = ABOUT.timeline.reduce(
	(last, item, index) => (item.status === "done" ? index : last),
	-1,
);

export default function About() {
	const reduceMotion = useReducedMotion();
	const trackRef = useRef(null);
	const dotRefs = useRef([]);
	const [doneHeight, setDoneHeight] = useState(0);

	const { scrollYProgress } = useScroll({
		target: trackRef,
		offset: ["start 80%", "end 55%"],
	});
	const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

	const tiltX = useMotionValue(0);
	const tiltY = useMotionValue(0);
	const smoothX = useSpring(tiltX, { stiffness: 140, damping: 18, mass: 0.4 });
	const smoothY = useSpring(tiltY, { stiffness: 140, damping: 18, mass: 0.4 });
	const stickerX = useTransform(smoothX, [-8, 8], [-3, 3]);
	const stickerY = useTransform(smoothY, [-8, 8], [-3, 3]);

	useEffect(() => {
		const track = trackRef.current;
		if (!track) return undefined;

		const measure = () => {
			const lastDot = dotRefs.current[LAST_DONE_INDEX];
			if (!lastDot) return;

			let offset = 0;
			let node = lastDot;
			while (node && node !== track) {
				offset += node.offsetTop;
				node = node.offsetParent;
			}

			setDoneHeight(node === track ? Math.max(0, offset) : 0);
		};

		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(track);
		window.addEventListener("resize", measure);

		return () => {
			observer.disconnect();
			window.removeEventListener("resize", measure);
		};
	}, []);

	const handlePointerMove = (event) => {
		if (reduceMotion) return;
		const rect = event.currentTarget.getBoundingClientRect();
		const px = (event.clientX - rect.left) / rect.width - 0.5;
		const py = (event.clientY - rect.top) / rect.height - 0.5;
		tiltX.set(px * -10);
		tiltY.set(py * 10);
	};

	const resetTilt = () => {
		tiltX.set(0);
		tiltY.set(0);
	};

	const handleAnchor = (event, id) => {
		event.preventDefault();
		scrollToId(id);
	};

	return (
		<section className="section about" id="about">
			<div className="container">
				<div className="about-hero">
					<div className="about-copy">
						<Reveal>
							<p className="about-eyebrow">HEY, I&apos;M RAYAN.</p>
						</Reveal>

						<div className="about-roles">
							{ABOUT.roles.map((role, index) => (
								<Reveal key={role.label} delay={0.07 * index} y={26}>
									<p className="about-role">
										<span
											className={`about-role-dot about-role-dot--${role.dot}`}
											aria-hidden="true"
										/>
										<span>{role.label}</span>
									</p>
								</Reveal>
							))}
						</div>

						<Reveal delay={0.16} y={26}>
							<p className="about-text">{ABOUT.bio}</p>
						</Reveal>

						<Reveal delay={0.22} y={24}>
							<div className="about-actions">
								<a
									className="about-keycap about-keycap--orange"
									href="#work"
									onClick={(event) => handleAnchor(event, "work")}
								>
									SEE MY WORK
								</a>
								<a
									className="about-keycap about-keycap--cream"
									href="#contact"
									onClick={(event) => handleAnchor(event, "contact")}
								>
									CONTACT
								</a>
							</div>
						</Reveal>
					</div>

					<figure
						className="about-photo-col"
						onMouseMove={handlePointerMove}
						onMouseLeave={resetTilt}
					>
						<motion.div
							className="about-photo-tilt"
							style={{
								rotateX: reduceMotion ? 0 : smoothY,
								rotateY: reduceMotion ? 0 : smoothX,
							}}
						>
							<div className="about-photo-frame">
								<img
									className="about-photo"
									src={aboutPhoto}
									alt="Rayan Arssi, the profile shot"
								/>
							</div>

							<motion.span
								className="about-sticker about-sticker--photo"
								style={{
									x: reduceMotion ? 0 : stickerX,
									y: reduceMotion ? 0 : stickerY,
									rotate: 4,
								}}
								aria-hidden="true"
							>
								PHOTO 02
							</motion.span>

							<motion.span
								className="about-sticker about-sticker--tag"
								style={{
									x: reduceMotion ? 0 : stickerX,
									y: reduceMotion ? 0 : stickerY,
									rotate: -6,
								}}
								aria-hidden="true"
							>
								RA × 2026
							</motion.span>
						</motion.div>

						<figcaption className="about-caption handnote">
							the profile shot, obviously
						</figcaption>
					</figure>
				</div>

				<div className="about-timeline">
					<header className="about-timeline-head">
						<Reveal>
							<h2 className="about-timeline-title">THE ROAD SO FAR</h2>
						</Reveal>
						<Reveal delay={0.12}>
							<span className="handnote">2022 → now</span>
						</Reveal>
					</header>

					<div className="about-timeline-track" ref={trackRef}>
						<span className="about-timeline-base" aria-hidden="true" />
						<motion.span
							className="about-timeline-progress"
							aria-hidden="true"
							style={{
								scaleY: reduceMotion ? 1 : lineScale,
								height: doneHeight ? `${doneHeight}px` : 0,
							}}
						/>

						<ol className="about-timeline-list">
							{ABOUT.timeline.map((item, index) => {
								const isCurrent = item.status === "current";

								return (
									<motion.li
										key={item.year}
										className={`about-tl-row ${
											isCurrent ? "is-current" : "is-done"
										}`}
										initial={reduceMotion ? false : { opacity: 0, y: 24 }}
										whileInView={{ opacity: 1, y: 0 }}
										viewport={{ once: true, margin: "-8% 0px" }}
										transition={{
											duration: reduceMotion ? 0 : 0.5,
											ease,
											delay: reduceMotion ? 0 : 0.08 * index,
										}}
									>
										<span
											className="about-tl-dot"
											aria-hidden="true"
											ref={(node) => {
												dotRefs.current[index] = node;
											}}
										/>

										<time className="about-tl-year" dateTime={item.year}>
											{item.year}
										</time>

										<div className="about-tl-card">
											<span className="about-tl-text">{item.text}</span>
											<span className="about-tl-tag">{item.tag}</span>
										</div>
									</motion.li>
								);
							})}
						</ol>
					</div>
				</div>
			</div>
		</section>
	);
}
