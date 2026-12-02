import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import emailjs from "@emailjs/browser";
import { EMAILJS } from "../lib/email";
import { CONTACT } from "../data/contact";

const ease = [0.22, 1, 0.36, 1];
const HEADING = ["LET'S", "MAKE IT", "ALIVE."];
const INITIAL = { name: "", email: "", message: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = (values) => {
	const next = {};

	if (!values.name.trim()) next.name = "Please enter your name.";
	if (!values.email.trim()) {
		next.email = "Please enter your email.";
	} else if (!EMAIL_RE.test(values.email.trim())) {
		next.email = "Enter a valid email address.";
	}
	if (!values.message.trim()) next.message = "Tell me a little about your project.";

	return next;
};

function FormField({
	field,
	label,
	value,
	error,
	onChange,
	placeholder,
	textarea = false,
}) {
	const id = `contact-${field}`;
	const errorId = `${id}-error`;
	const describedBy = error ? errorId : undefined;

	return (
		<div className={`contact-field${error ? " has-error" : ""}`}>
			<label className="contact-field-label" htmlFor={id}>
				{label}
			</label>
			{textarea ? (
				<textarea
					id={id}
					className="contact-input contact-input--area"
					name={field}
					required
					placeholder={placeholder}
					value={value}
					onChange={onChange}
					aria-invalid={Boolean(error)}
					aria-describedby={describedBy}
				/>
			) : (
				<input
					id={id}
					className="contact-input"
					type={field === "email" ? "email" : "text"}
					name={field}
					required
					placeholder={placeholder}
					value={value}
					onChange={onChange}
					aria-invalid={Boolean(error)}
					aria-describedby={describedBy}
				/>
			)}
			{error && (
				<span className="contact-field-error" id={errorId}>
					{error}
				</span>
			)}
		</div>
	);
}

export default function Contact() {
	const [form, setForm] = useState(INITIAL);
	const [errors, setErrors] = useState({});
	const [status, setStatus] = useState("idle");
	const [submitPressed, setSubmitPressed] = useState(false);
	const formRef = useRef(null);
	const pressTimer = useRef(null);
	const reduceMotion = useReducedMotion();

	useEffect(
		() => () => {
			window.clearTimeout(pressTimer.current);
		},
		[],
	);

	const set = (key) => (event) => {
		const { value } = event.target;
		setForm((current) => ({ ...current, [key]: value }));
		setErrors((current) => {
			if (!current[key]) return current;
			const next = { ...current };
			delete next[key];
			return next;
		});
	};

	const onSubmit = async (event) => {
		event.preventDefault();
		if (status === "sending") return;

		const nextErrors = validate(form);
		if (Object.keys(nextErrors).length) {
			setErrors(nextErrors);
			setStatus("idle");
			const firstField = Object.keys(nextErrors)[0];
			formRef.current
				?.querySelector(`[name="${firstField}"]`)
				?.focus();
			return;
		}

		setErrors({});
		setStatus("sending");

		try {
			await emailjs.send(
				EMAILJS.serviceId,
				EMAILJS.templateId,
				{
					from_name: form.name,
					from_email: form.email,
					message: form.message,
					to_email: CONTACT.email,
				},
				EMAILJS.publicKey,
			);
			setStatus("sent");
			setForm(INITIAL);
		} catch (err) {
			console.error(err);
			setStatus("error");
		}
	};

	const onFormKeyDown = (event) => {
		if (!(event.ctrlKey || event.metaKey) || event.key !== "Enter") return;
		event.preventDefault();
		if (status === "sending") return;

		setSubmitPressed(true);
		window.clearTimeout(pressTimer.current);
		pressTimer.current = window.setTimeout(() => setSubmitPressed(false), 170);
		event.currentTarget.requestSubmit();
	};

	const reset = () => {
		setForm(INITIAL);
		setErrors({});
		setStatus("idle");
	};

	const lineContainer = {
		hidden: {},
		visible: reduceMotion
			? {}
			: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
	};

	const lineVariants = reduceMotion
		? {
				hidden: { opacity: 1, y: 0 },
				visible: { opacity: 1, y: 0 },
			}
		: {
				hidden: { opacity: 0, y: "0.35em" },
				visible: {
					opacity: 1,
					y: 0,
					transition: { duration: 0.72, ease },
				},
			};

	const submitLabel =
		status === "sending"
			? "SENDING…"
			: status === "error"
				? "TRY AGAIN ↵"
				: "SEND MESSAGE ↵";

	return (
		<section
			className="section contact"
			id="contact"
			aria-labelledby="contact-title"
		>
			<div className="container">
				<div className="contact-top">
					<span className="contact-kicker">
						HAVE AN IDEA, PROJECT OR OPPORTUNITY?
					</span>
				</div>

				<div className="contact-grid">
					<div className="contact-copy">
						<motion.h2
							className="contact-heading"
							id="contact-title"
							aria-label="Let's make it alive."
							initial="hidden"
							whileInView="visible"
							viewport={{ once: true, margin: "-10% 0px" }}
							variants={lineContainer}
						>
							{HEADING.map((line) => (
								<motion.span
									className="contact-line"
									key={line}
									variants={lineVariants}
								>
									{line === "ALIVE." ? (
										<span className="contact-alive">{line}</span>
									) : (
										line
									)}
								</motion.span>
							))}
						</motion.h2>

						<motion.div
							className="contact-lead"
							initial={reduceMotion ? false : { opacity: 0, y: 18 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, margin: "-8% 0px" }}
							transition={{
								duration: reduceMotion ? 0 : 0.7,
								delay: reduceMotion ? 0 : 0.32,
								ease,
							}}
						>
							<a
								className="contact-mail"
								href={`mailto:${CONTACT.email}`}
								data-cursor="WRITE"
							>
								{CONTACT.email}
							</a>

							<div className="contact-actions">
								{CONTACT.links.map((link) => (
									<a
										key={link.id}
										className="contact-keycap"
										href={link.href}
										target={link.external ? "_blank" : undefined}
										rel={link.external ? "noopener noreferrer" : undefined}
										data-cursor={link.external ? "LINK" : "WRITE"}
									>
										{link.label}
									</a>
								))}
							</div>
						</motion.div>
					</div>

					<motion.div
						className="contact-card"
						initial={reduceMotion ? false : { opacity: 0, y: 26 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, margin: "-8% 0px" }}
						transition={{
							duration: reduceMotion ? 0 : 0.7,
							delay: reduceMotion ? 0 : 0.42,
							ease,
						}}
					>
						{status === "sent" ? (
							<div className="contact-success" role="status" aria-live="polite">
								<p className="contact-success-title">SENT ✓</p>
								<p className="contact-success-copy">
									Thanks for reaching out. I&apos;ll get back to you soon.
								</p>
								<button
									className="contact-reset"
									type="button"
									onClick={reset}
									data-cursor="WRITE"
								>
									SEND ANOTHER
								</button>
							</div>
						) : (
							<form
								ref={formRef}
								className="contact-form"
								onSubmit={onSubmit}
								onKeyDown={onFormKeyDown}
								noValidate
								aria-busy={status === "sending"}
							>
								<div className="contact-form-row">
									<FormField
										field="name"
										label="Your name"
										value={form.name}
										error={errors.name}
										onChange={set("name")}
										placeholder="Name"
									/>
									<FormField
										field="email"
										label="Your email"
										value={form.email}
										error={errors.email}
										onChange={set("email")}
										placeholder="email"
									/>
								</div>

								<FormField
									field="message"
									label="Your message"
									value={form.message}
									error={errors.message}
									onChange={set("message")}
									placeholder="Tell me about your project…"
									textarea
								/>

								<div className="contact-form-foot">
									<button
										className={`contact-submit${
											submitPressed ? " is-pressed" : ""
										}`}
										type="submit"
										disabled={status === "sending"}
										data-cursor="SEND"
									>
										{submitLabel}
									</button>
									<span className="contact-note" aria-hidden="true">
										say hi, I don&apos;t bite
									</span>
								</div>

								<p
									className={`contact-status${
										status === "error" ? " contact-status--error" : ""
									}`}
									role="status"
									aria-live="polite"
								>
									{status === "error" && (
										<>
											Something went wrong. Try again or email{" "}
											<a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
										</>
									)}
								</p>
							</form>
						)}
					</motion.div>
				</div>
			</div>
		</section>
	);
}
