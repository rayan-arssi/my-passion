import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { getLenis, scrollToId } from '../lib/scroll';

export const MENU_ITEMS = [
  {
    id: 'work',
    label: 'WORK',
    number: '01',
    color: 'coral',
    href: '#work',
    span: 8,
  },
  {
    id: 'posters',
    label: 'POSTERS',
    number: '02',
    color: 'cream',
    href: '#posters',
    span: 12,
  },
  {
    id: 'about',
    label: 'ABOUT',
    number: '03',
    color: 'cream',
    href: '#about',
    span: 11,
  },
  {
    id: 'skills',
    label: 'SKILLS',
    number: '04',
    color: 'blue',
    href: '#skills',
    span: 9,
  },
  {
    id: 'contact',
    label: 'CONTACT',
    number: '05',
    color: 'lime',
    href: '#contact',
    span: 20,
    enter: true,
  },
];

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const NAV_DELAY = 120;

function getSectionId() {
  const marker = window.scrollY + window.innerHeight * 0.35;
  let current = MENU_ITEMS[0].id;

  for (const item of MENU_ITEMS) {
    const section = document.getElementById(item.id);
    if (!section) continue;
    const top = section.getBoundingClientRect().top + window.scrollY;
    if (top <= marker) current = item.id;
  }

  return current;
}

export default function Menu({ open, setOpen }) {
  const [activeId, setActiveId] = useState(MENU_ITEMS[0].id);
  const [pressedId, setPressedId] = useState(null);
  const overlayRef = useRef(null);
  const navTimer = useRef(null);
  const scrollTimer = useRef(null);
  const reduceMotion = useReducedMotion();

  const clearTimers = useCallback(() => {
    window.clearTimeout(navTimer.current);
    window.clearTimeout(scrollTimer.current);
  }, []);

  const close = useCallback(() => {
    clearTimers();
    setOpen(false);
  }, [clearTimers, setOpen]);

  const navigate = useCallback(
    (item) => {
      clearTimers();
      setPressedId(item.id);
      navTimer.current = window.setTimeout(() => {
        setOpen(false);
        scrollTimer.current = window.setTimeout(
          () => scrollToId(item.id),
          reduceMotion ? 0 : 40,
        );
      }, NAV_DELAY);
    },
    [clearTimers, reduceMotion, setOpen],
  );

  const goHome = useCallback(
    (event) => {
      event.preventDefault();
      clearTimers();
      setPressedId(null);
      setOpen(false);
      scrollTimer.current = window.setTimeout(
        () => scrollToId('top'),
        reduceMotion ? 0 : 40,
      );
    },
    [clearTimers, reduceMotion, setOpen],
  );

  const selectItem = useCallback(
    (event, item) => {
      event.preventDefault();
      navigate(item);
    },
    [navigate],
  );

  useEffect(() => {
    if (!open) return undefined;

    const lenis = getLenis();
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;

    lenis?.stop();
    document.body.style.overflow = 'hidden';
    document.documentElement.classList.add('menu-is-open');
    setActiveId(getSectionId());
    setPressedId(null);

    const focusTimer = window.setTimeout(() => {
      overlayRef.current?.focus({ preventScroll: true });
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      lenis?.start();
      document.body.style.overflow = previousOverflow;
      document.documentElement.classList.remove('menu-is-open');
      window.setTimeout(() => {
        previousFocus?.focus?.({ preventScroll: true });
      }, 0);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
        return;
      }

      if (event.key === 'Tab') {
        const overlay = overlayRef.current;
        if (!overlay) return;
        const focusable = [...overlay.querySelectorAll(FOCUSABLE)];
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const outside = !focusable.includes(active);

        if (event.shiftKey && (outside || active === first)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (outside || active === last)) {
          event.preventDefault();
          first.focus();
        }
        return;
      }

      if (event.key === 'Enter') {
        if (event.repeat) return;
        const target =
          event.target instanceof Element
            ? event.target.closest('a, button')
            : null;
        if (target && overlayRef.current?.contains(target)) return;

        const contact = MENU_ITEMS.find((item) => item.id === 'contact');
        if (!contact) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        navigate(contact);
        return;
      }

      const index = Number.parseInt(event.key, 10);
      if (index < 1 || index > MENU_ITEMS.length) return;
      if (event.repeat) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      navigate(MENU_ITEMS[index - 1]);
    };

    const onKeyUp = (event) => {
      const index = Number.parseInt(event.key, 10);
      if (index < 1 || index > MENU_ITEMS.length) return;
      const id = MENU_ITEMS[index - 1].id;
      setPressedId((current) => (current === id ? null : current));
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, [close, navigate, open]);

  useEffect(
    () => () => {
      clearTimers();
    },
    [clearTimers],
  );

  const motionDuration = reduceMotion ? 0 : 0.2;
  const keyVariants = reduceMotion
    ? {
        hidden: { opacity: 1, y: 0 },
        visible: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 0 },
      }
    : {
        hidden: { opacity: 0, y: 24 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
        },
        exit: {
          opacity: 0,
          y: 14,
          transition: { duration: 0.16, ease: [0.4, 0, 1, 1] },
        },
      };
  const listVariants = reduceMotion
    ? {
        hidden: {},
        visible: {},
      }
    : {
        hidden: {},
        visible: { transition: { staggerChildren: 0.04, delayChildren: 0.03 } },
      };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={overlayRef}
          className="mm"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: motionDuration, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mm__frame">
            <div className="mm__bar">
              <a
                className="mm__logo"
                href="#top"
                onClick={goHome}
                aria-label="Rayan Arssi — back to top"
              >
                RA
              </a>

              <button
                type="button"
                className="mm__esc"
                onClick={close}
                aria-label="Close menu"
              >
                <span>ESC</span>
                <span aria-hidden="true">✕</span>
              </button>
            </div>

            <nav className="mm__nav" aria-label="Main menu">
              <motion.div
                className="mm__keys"
                variants={listVariants}
                initial="hidden"
                animate="visible"
              >
                {MENU_ITEMS.map((item) => (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    className={`mm-key mm-key--${item.color}${
                      activeId === item.id ? ' is-active' : ''
                    }${pressedId === item.id ? ' is-pressed' : ''}`}
                    style={{ '--mm-span': String(item.span) }}
                    aria-current={activeId === item.id ? 'page' : undefined}
                    aria-label={
                      item.id === 'contact'
                        ? 'Contact — press Enter'
                        : item.label
                    }
                    data-menu-item={item.id}
                    variants={keyVariants}
                    onClick={(event) => selectItem(event, item)}
                  >
                    <span className="mm-key__number">
                      {item.number}
                      {item.enter && ' · ↵'}
                    </span>
                    <span className="mm-key__label">{item.label}</span>
                  </motion.a>
                ))}
              </motion.div>
            </nav>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
