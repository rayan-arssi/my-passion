import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { STATEMENT_KEYS } from '../data/statement';

const ease = [0.22, 1, 0.36, 1];
const HEADLINE_LINES = ['GOOD DESIGN', 'SHOULD FEEL'];

const KEY_BY_CODE = {
  Escape: 'escape',
  Tab: 'tab',
  ShiftLeft: 'shift',
  ShiftRight: 'shift',
  AltLeft: 'alt',
  AltRight: 'alt',
  Slash: 'slash',
  NumpadDivide: 'slash',
  Enter: 'enter',
  NumpadEnter: 'enter',
  Space: 'space',
  MetaLeft: 'cmd',
  MetaRight: 'cmd',
  OSLeft: 'cmd',
  OSRight: 'cmd',
};

const KEY_BY_KEY = {
  Escape: 'escape',
  Tab: 'tab',
  Shift: 'shift',
  Alt: 'alt',
  '/': 'slash',
  Enter: 'enter',
  ' ': 'space',
  Meta: 'cmd',
};

const headingVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.08 },
  },
};

const lineVariants = {
  hidden: { opacity: 0, y: 42 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.72, ease },
  },
};

const aliveVariants = {
  hidden: { opacity: 0, y: -30 },
  visible: {
    opacity: 1,
    y: [-30, 6, 0],
    transition: {
      delay: 0.28,
      duration: 0.58,
      times: [0, 0.7, 1],
      ease,
    },
  },
};

function resolveKey(event) {
  return KEY_BY_CODE[event.code] ?? KEY_BY_KEY[event.key];
}

export default function Statement() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const keyRefs = useRef([]);
  const [pressed, setPressed] = useState(() => new Set());

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const isInView = () => {
      const rect = section.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    };

    const addPressed = (id) => {
      setPressed((current) => {
        if (current.has(id)) return current;
        const next = new Set(current);
        next.add(id);
        return next;
      });
    };

    const removePressed = (id) => {
      setPressed((current) => {
        if (!current.has(id)) return current;
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    };

    const clearPressed = () => {
      setPressed((current) => (current.size ? new Set() : current));
    };

    const onKeyDown = (event) => {
      if (!isInView()) return;
      if (document.documentElement.classList.contains('menu-is-open')) return;

      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(
          'input, textarea, select, [contenteditable="true"]',
        )
      ) {
        return;
      }

      const id = resolveKey(event);
      if (id) addPressed(id);
    };

    const onKeyUp = (event) => {
      const id = resolveKey(event);
      if (id) removePressed(id);
    };

    const onVisibilityChange = () => {
      if (document.hidden) clearPressed();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearPressed);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearPressed);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) return undefined;
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;

    const section = sectionRef.current;
    if (!section) return undefined;

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const apply = () => {
      frame = 0;
      const nx = (pointerX / window.innerWidth - 0.5) * 2;
      const ny = (pointerY / window.innerHeight - 0.5) * 2;

      STATEMENT_KEYS.forEach((key, index) => {
        const node = keyRefs.current[index];
        if (!node) return;

        const amount = key.depth * 4;
        node.style.setProperty('--parallax-x', `${(-nx * amount).toFixed(2)}px`);
        node.style.setProperty('--parallax-y', `${(-ny * amount).toFixed(2)}px`);
      });
    };

    const onPointerMove = (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(apply);
    };

    const reset = () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }

      STATEMENT_KEYS.forEach((key, index) => {
        const node = keyRefs.current[index];
        if (!node) return;
        node.style.setProperty('--parallax-x', '0px');
        node.style.setProperty('--parallax-y', '0px');
      });
    };

    section.addEventListener('pointermove', onPointerMove);
    section.addEventListener('pointerleave', reset);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', reset);
    };
  }, [reduceMotion]);

  return (
    <section
      className="statement"
      id="statement"
      ref={sectionRef}
      aria-labelledby="statement-title"
    >
      <motion.h1
        className="statement-heading"
        id="statement-title"
        variants={reduceMotion ? undefined : headingVariants}
        initial={reduceMotion ? false : 'hidden'}
        whileInView={reduceMotion ? undefined : 'visible'}
        viewport={{ once: true, amount: 0.35 }}
      >
        {HEADLINE_LINES.map((line) => (
          <motion.span
            className="statement-line"
            key={line}
            variants={reduceMotion ? undefined : lineVariants}
          >
            {line}
          </motion.span>
        ))}
        <motion.span
          className="statement-line"
          variants={reduceMotion ? undefined : lineVariants}
        >
          <motion.span
            className="statement-alive-drop"
            variants={reduceMotion ? undefined : aliveVariants}
          >
            <span className="statement-alive">ALIVE.</span>
          </motion.span>
        </motion.span>
      </motion.h1>

      <div className="statement-keys" aria-hidden="true">
        {STATEMENT_KEYS.map((key, index) => (
          <span
            key={key.id}
            ref={(node) => {
              keyRefs.current[index] = node;
            }}
            className={`statement-key statement-key--${key.color}${
              key.secondary ? ' statement-key--secondary' : ''
            }${pressed.has(key.id) ? ' is-pressed' : ''}`}
            style={{
              top: key.top,
              left: key.left,
              right: key.right,
              '--key-rot': `${key.rotation}deg`,
              '--key-edge': key.edge,
              '--key-font-size': key.fontSize,
              '--key-border': key.border ? `${key.border}px` : '0px',
              '--float-delay': key.delay,
            }}
          >
            <span className="statement-key-bob">
              <span className="statement-keycap">{key.label}</span>
            </span>
          </span>
        ))}
      </div>

      <div className="statement-marks" aria-hidden="true">
        <span className="statement-mark statement-mark--asterisk">*</span>
        <span className="statement-mark statement-mark--arrow-up">↗</span>
        <span className="statement-mark statement-mark--arrow-down">↘</span>
        <span className="statement-mark statement-mark--x">×</span>
        <span className="statement-mark statement-mark--dot" />
      </div>

      <div className="statement-notes" aria-hidden="true">
        <span className="statement-note statement-note--right">
          press ↵ to feel it
        </span>
        <span className="statement-note statement-note--left">
          (hold shift for more)
        </span>
        <span className="statement-hint">scroll ↓ or hit space</span>
      </div>
    </section>
  );
}
