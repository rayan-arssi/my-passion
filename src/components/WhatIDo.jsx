import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Reveal from './Reveal';

const ease = [0.22, 1, 0.36, 1];
const ROW_COLORS = ['orange', 'cream', 'blue', 'lime'];

export const WHAT_I_DO_MODES = {
  DESIGN: {
    label: 'DESIGN',
    letter: 'D',
    sublabel: 'DESIGN',
    tagline: '→ the look & the feel',
    accent: 'orange',
    items: [
      { number: '01', title: 'UI / UX', color: 'orange' },
      { number: '02', title: 'WEB DESIGN', color: 'cream' },
      { number: '03', title: 'BRANDING', color: 'blue' },
      { number: '04', title: '3D', color: 'lime' },
      { number: '05', title: 'VISUAL DESIGN', color: 'orange' },
    ],
  },
  DEVELOPMENT: {
    label: 'DEVELOPMENT',
    letter: 'Dev',
    sublabel: 'DEVELOPMENT',
    tagline: '→ the logic & the code',
    accent: 'blue',
    items: [
      { number: '01', title: 'REACT', color: 'orange' },
      { number: '02', title: 'JAVASCRIPT', color: 'cream' },
      { number: '03', title: 'HTML / CSS', color: 'blue' },
      { number: '04', title: 'API', color: 'lime' },
      { number: '05', title: 'FRONTEND', color: 'orange' },
      { number: '06', title: 'BACKEND', color: 'cream' },
      { number: '07', title: '3D WEB', color: 'blue' },
    ],
  },
};

const MODE_KEYS = Object.keys(WHAT_I_DO_MODES);

const COLOR_META = {
  orange: {
    face: 'var(--orange)',
    edge: 'var(--orange-edge)',
    ink: '#ffffff',
  },
  cream: {
    face: 'var(--cream)',
    edge: 'var(--cream-edge)',
    ink: 'var(--bg)',
  },
  blue: {
    face: 'var(--blue)',
    edge: 'var(--blue-edge)',
    ink: '#ffffff',
  },
  lime: {
    face: 'var(--lime)',
    edge: 'var(--lime-edge)',
    ink: 'var(--bg)',
  },
};

const colorForRow = (index) => ROW_COLORS[index % ROW_COLORS.length];

export default function WhatIDo() {
  const [modeKey, setModeKey] = useState(MODE_KEYS[0]);
  const [hoveredColor, setHoveredColor] = useState(null);
  const [pressedIndex, setPressedIndex] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const rowRefs = useRef([]);
  const tabRefs = useRef([]);
  const pressTimer = useRef(null);
  const reduceMotion = useReducedMotion();

  const mode = WHAT_I_DO_MODES[modeKey];
  const accent = COLOR_META[hoveredColor || mode.accent] || COLOR_META.orange;

  useEffect(
    () => () => {
      window.clearTimeout(pressTimer.current);
    },
    [],
  );

  const selectMode = (nextKey, focusTab = false) => {
    if (nextKey === modeKey) return;
    setModeKey(nextKey);
    setHoveredColor(null);
    setPressedIndex(null);
    setActiveIndex(0);
    if (focusTab) {
      requestAnimationFrame(() => {
        tabRefs.current[MODE_KEYS.indexOf(nextKey)]?.focus();
      });
    }
  };

  const openItem = (item, index) => {
    setPressedIndex(index);
    window.clearTimeout(pressTimer.current);
    pressTimer.current = window.setTimeout(() => {
      setPressedIndex(null);
    }, 180);

    if (!item.href) return;
    window.setTimeout(
      () => {
        document.querySelector(item.href)?.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      },
      reduceMotion ? 0 : 120,
    );
  };

  const handleKeyDown = (event) => {
    if (event.defaultPrevented) return;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const current = MODE_KEYS.indexOf(modeKey);
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const next = MODE_KEYS[(current + direction + MODE_KEYS.length) % MODE_KEYS.length];
      selectMode(next, true);
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const rows = rowRefs.current.filter(Boolean);
      if (!rows.length) return;
      event.preventDefault();
      const current = rows.indexOf(document.activeElement);
      let next;

      if (current === -1) {
        next = event.key === 'ArrowDown' ? 0 : rows.length - 1;
      } else {
        next = current + (event.key === 'ArrowDown' ? 1 : -1);
      }

      next = Math.max(0, Math.min(rows.length - 1, next));
      setActiveIndex(next);
      setHoveredColor(mode.items[next]?.color || null);
      rows[next].focus();
      return;
    }

    if (event.key === 'Enter') {
      const row = event.target instanceof Element ? event.target.closest('.whatido-item') : null;
      if (!row) return;
      const index = rowRefs.current.indexOf(row);
      if (index === -1) return;
      openItem(mode.items[index], index);
    }
  };

  return (
    <section
      className="section whatido"
      id="whatido"
      style={{
        '--whatido-accent': accent.face,
        '--whatido-accent-edge': accent.edge,
        '--whatido-accent-ink': accent.ink,
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="container">
        <header className="section-head whatido-head">
          <Reveal>
            <h2 className="section-title">WHAT I DO</h2>
          </Reveal>
          <Reveal delay={0.12}>
            <span className="handnote">one brain, two modes</span>
          </Reveal>
        </header>

        <Reveal className="whatido-togglewrap">
          <div className="whatido-toggle" role="tablist" aria-label="What I do mode">
            {MODE_KEYS.map((key, index) => {
              const item = WHAT_I_DO_MODES[key];
              const selected = modeKey === key;
              const panelId = `whatido-panel-${key.toLowerCase()}`;

              return (
                <button
                  key={key}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  id={`whatido-tab-${key.toLowerCase()}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={selected ? panelId : undefined}
                  tabIndex={selected ? 0 : -1}
                  className={`whatido-togglebtn${selected ? ' whatido-togglebtn--active' : ''}`}
                  onClick={() => selectMode(key)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="whatido-body">
          <div className="whatido-mode">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={modeKey}
                id={`whatido-panel-${modeKey.toLowerCase()}`}
                role="tabpanel"
                aria-labelledby={`whatido-tab-${modeKey.toLowerCase()}`}
                aria-live="polite"
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduceMotion ? 0 : 0.26, ease }}
              >
                <span className="whatido-mode-label">{mode.tagline}</span>

                <motion.ul
                  className="whatido-list"
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: reduceMotion
                      ? {}
                      : { transition: { staggerChildren: 0.04, delayChildren: 0.03 } },
                  }}
                >
                  {mode.items.map((item, index) => {
                    const color = item.color || colorForRow(index);

                    return (
                      <motion.li
                        key={`${modeKey}-${item.number}-${item.title}`}
                        ref={(node) => {
                          rowRefs.current[index] = node;
                        }}
                        className={`whatido-item whatido-item--${color}${
                          pressedIndex === index ? ' is-pressed' : ''
                        }`}
                        role={item.href ? 'link' : undefined}
                        tabIndex={activeIndex === index ? 0 : -1}
                        onMouseEnter={() => setHoveredColor(color)}
                        onMouseLeave={() => setHoveredColor(null)}
                        onFocus={() => {
                          setActiveIndex(index);
                          setHoveredColor(color);
                        }}
                        onBlur={(event) => {
                          if (!event.currentTarget.contains(event.relatedTarget)) {
                            setHoveredColor(null);
                          }
                        }}
                        onClick={() => openItem(item, index)}
                        variants={
                          reduceMotion
                            ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
                            : {
                                hidden: { opacity: 0, y: 22 },
                                visible: {
                                  opacity: 1,
                                  y: 0,
                                  transition: { duration: 0.42, ease },
                                },
                              }
                        }
                      >
                        <span className="whatido-num">{item.number}</span>
                        <span className="whatido-name">{item.title}</span>
                        <span className="whatido-cue" aria-hidden="true">
                          <span>{item.number}</span>
                          <span className="whatido-cue-arrow">→</span>
                        </span>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="whatido-side" aria-hidden="true">
            <span className="whatido-side-ring" />
            <div className="whatido-side-inner">
              <motion.span
                key={modeKey}
                className={`whatido-side-big${
                  mode.letter.length > 1 ? ' whatido-side-big--dev' : ''
                }`}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.3, ease }}
              >
                {mode.letter}
              </motion.span>
              <span className="whatido-side-sub">{mode.sublabel}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
