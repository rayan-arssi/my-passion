import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { scrollToId } from '../lib/scroll';

export default function Navbar({ menuOpen, setMenuOpen }) {
  const [overToolbox, setOverToolbox] = useState(false);

  useEffect(() => {
    const section = document.getElementById('skills');
    if (!section) return undefined;

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const navLine = 46;
      setOverToolbox(rect.top <= navLine && rect.bottom >= navLine);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <motion.header
      className={`nav${overToolbox ? ' nav--toolbox' : ''}`}
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
    >
      <button
        className="nav-logo"
        data-cursor="TOP"
        onClick={() => scrollToId('top')}
        aria-label="Back to top"
      >
        RA
      </button>
      <button
        className={`nav-menu${menuOpen ? ' nav-menu--open' : ''}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
      >
        <span className="nav-menu-label">{menuOpen ? 'CLOSE' : 'MENU'}</span>
        <span className="nav-menu-icon" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
    </motion.header>
  );
}
