import { useEffect, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';

export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [overRow, setOverRow] = useState(false);

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (!fine) return;
    setEnabled(true);
    document.documentElement.classList.add('has-cursor');

    const move = (e) => {
      const target = e.target instanceof Element ? e.target : null;
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const projectModal = Boolean(target?.closest('.work-modal'));
      const projectCard = Boolean(target?.closest('.work-modal-card'));
      const darkModalKey = Boolean(target?.closest('.work-modal-close'));
      const lightbox = Boolean(target?.closest('.pwall-lightbox'));
      const lightboxControls = Boolean(target?.closest('.pwall-lightbox-controls'));
      setOverDark(
        Boolean(target?.closest('.about, .contact, .footer, .mm, .kbd-hero')) ||
          (lightbox && !lightboxControls) ||
          (projectModal && (!projectCard || darkModalKey)),
      );
      setOverRow(
        Boolean(
          target?.closest(
            '.about-tl-row, .statement-keycap, .contact-mail, .contact-keycap, .contact-submit, .contact-reset, .footer-top, .work-row, .work-modal-close, .work-modal-nav, .work-modal-live, .pwall-tile, .pwall-filter, .pwall-lb-key',
          ),
        ),
      );
    };
    const leave = () => {
      setVisible(false);
      setOverDark(false);
      setOverRow(false);
    };

    window.addEventListener('mousemove', move);
    document.documentElement.addEventListener('mouseleave', leave);
    return () => {
      window.removeEventListener('mousemove', move);
      document.documentElement.removeEventListener('mouseleave', leave);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      className={`cursor-dot${overDark ? ' cursor-dot--cream' : ''}${
        overRow ? ' cursor-dot--grow' : ''
      }`}
      style={{ x, y, opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.15 }}
    />
  );
}
