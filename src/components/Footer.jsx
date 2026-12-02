import { scrollToId } from '../lib/scroll';
import { CONTACT } from '../data/contact';

const year = new Date().getFullYear();

export default function Footer() {
  const { footer } = CONTACT;

  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <p className="footer-name">{footer.name}</p>
          <p className="footer-sub">{footer.tagline}</p>
        </div>
      </div>

      <div className="footer-bottom">
        <span className="footer-copy">
          {footer.copyright} {year}
        </span>
        <span className="footer-made">
          {footer.madeWith.prefix}{' '}
          <b className="footer-made-design">{footer.madeWith.design}</b>{' '}
          {footer.madeWith.separator}{' '}
          <b className="footer-made-code">{footer.madeWith.code}</b>
        </span>
        <button
          className="footer-top"
          type="button"
          onClick={() => scrollToId('top')}
        >
          {footer.backToTop}
        </button>
      </div>
    </footer>
  );
}
