import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { scrollToId } from '../lib/scroll';

export default function Navbar({ menuOpen, setMenuOpen }) {
  const [overToolbox, setOverToolbox] = useState(false);
  const [overStatement, setOverStatement] = useState(false);
  const [overWork, setOverWork] = useState(false);
  const [overPosters, setOverPosters] = useState(false);

  useEffect(() => {
    const toolbox = document.getElementById('skills');
    const statement = document.getElementById('statement');
    const work = document.getElementById('work');
    const posters = document.getElementById('posters');
    if (!toolbox && !statement && !work && !posters) return undefined;

    let frame = 0;

    const update = () => {
      frame = 0;
      const navLine = 46;
      const toolboxRect = toolbox?.getBoundingClientRect();
      const statementRect = statement?.getBoundingClientRect();
      const workRect = work?.getBoundingClientRect();
      const postersRect = posters?.getBoundingClientRect();

      setOverToolbox(
        Boolean(toolboxRect && toolboxRect.top <= navLine && toolboxRect.bottom >= navLine),
      );
      setOverStatement(
        Boolean(
          statementRect &&
            statementRect.top <= navLine &&
            statementRect.bottom >= navLine,
        ),
      );
      setOverWork(
        Boolean(workRect && workRect.top <= navLine && workRect.bottom >= navLine),
      );
      setOverPosters(
        Boolean(
          postersRect &&
            postersRect.top <= navLine &&
            postersRect.bottom >= navLine,
        ),
      );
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
      className={`nav${overToolbox ? ' nav--toolbox' : ''}${
        overStatement ? ' nav--statement' : ''
      }${overWork ? ' nav--work' : ''}${overPosters ? ' nav--posters' : ''}`}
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
