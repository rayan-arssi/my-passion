import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Reveal from './Reveal';
import { TOOL_CATEGORIES, TOOL_COUNT } from '../data/toolbox';

const TIP_WIDTH = 200;
const TIP_GAP = 14;
const EDGE_MARGIN = 10;
const NAV_CLEARANCE = 8;

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function ToolKey({ tool, isActive, onHover, onFocus, onBlur, onTap }) {
  const keyRef = useRef(null);
  const tipRef = useRef(null);
  const pointerType = useRef('');
  const [placement, setPlacement] = useState({ shift: 0, below: false });
  const tipId = tool.description ? `tool-tip-${slugify(tool.name)}` : undefined;

  useLayoutEffect(() => {
    if (!isActive || !tool.description) return undefined;

    const update = () => {
      const element = keyRef.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const tipHalf = Math.min(TIP_WIDTH, window.innerWidth - EDGE_MARGIN * 2) / 2;
      const center = rect.left + rect.width / 2;
      let shift = 0;

      if (center - tipHalf < EDGE_MARGIN) {
        shift = EDGE_MARGIN - (center - tipHalf);
      } else if (center + tipHalf > window.innerWidth - EDGE_MARGIN) {
        shift = window.innerWidth - EDGE_MARGIN - (center + tipHalf);
      }

      const navBottom =
        document.querySelector('.nav')?.getBoundingClientRect().bottom ?? 0;
      const tipHeight = tipRef.current?.getBoundingClientRect().height ?? 110;
      const below =
        rect.top - TIP_GAP - tipHeight < navBottom + NAV_CLEARANCE;

      setPlacement((current) =>
        current.shift === shift && current.below === below
          ? current
          : { shift, below },
      );
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isActive, tool.description]);

  const handleClick = (event) => {
    if (pointerType.current !== 'touch' && pointerType.current !== 'pen') return;
    onTap(tool, event.currentTarget);
  };

  return (
    <span className={`tool-key-wrap${isActive ? ' is-open' : ''}`}>
      <button
        ref={keyRef}
        type="button"
        className={`tool-key tool-key--${tool.color}${isActive ? ' is-open' : ''}`}
        aria-describedby={tipId}
        onPointerDown={(event) => {
          pointerType.current = event.pointerType;
        }}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') onHover(tool);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') onHover(null);
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) onFocus(tool);
        }}
        onBlur={() => onBlur(tool)}
        onClick={handleClick}
      >
        {tool.name}
      </button>

      {tool.description && (
        <span
          ref={tipRef}
          id={tipId}
          role="tooltip"
          className={`tool-tip${isActive ? ' is-open' : ''}${
            placement.below ? ' tool-tip--below' : ''
          }`}
          style={{ '--tip-shift': `${placement.shift}px` }}
        >
          <span className="tool-tip-name">{tool.name}</span>{' '}
          <span className="tool-tip-text">{tool.description}</span>
        </span>
      )}
    </span>
  );
}

export default function Toolbox() {
  const [hoverId, setHoverId] = useState(null);
  const [focusId, setFocusId] = useState(null);
  const [tapId, setTapId] = useState(null);
  const activeId = tapId ?? focusId ?? hoverId;

  useEffect(() => {
    if (!tapId) return undefined;

    const closeOutside = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('.tool-key-wrap')) return;

      setTapId(null);
      setHoverId(null);
      setFocusId(null);

      const active = document.activeElement;
      if (active instanceof HTMLElement && active.closest('.tool-key-wrap')) {
        active.blur();
      }
    };

    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [tapId]);

  const handleTap = (tool, button) => {
    if (tapId === tool.name) {
      setTapId(null);
      setHoverId(null);
      setFocusId(null);
      button.blur();
      return;
    }

    setTapId(tool.name);
  };

  return (
    <section className="section toolbox" id="skills" aria-labelledby="toolbox-title">
      <div className="container">
        <header className="toolbox-head">
          <Reveal>
            <h2 className="toolbox-title" id="toolbox-title">
              MY TOOLBOX
            </h2>
          </Reveal>
          <Reveal delay={0.12} className="toolbox-meta">
            <span className="toolbox-count" aria-label={`${TOOL_COUNT} tools`}>
              {TOOL_COUNT}
            </span>
            <span className="toolbox-tagline">
              hover a key, see how I use it
            </span>
          </Reveal>
        </header>

        <div className="toolbox-rows">
          {TOOL_CATEGORIES.map((category) => (
            <div className="toolbox-row" key={category.name}>
              <div className="toolbox-row-head">
                <span className="toolbox-row-num">{category.number}</span>
                <h3 className="toolbox-row-name">{category.name}</h3>
              </div>

              <ul className="toolbox-keys">
                {category.tools.map((tool) => (
                  <li className="toolbox-key-item" key={tool.name}>
                    <ToolKey
                      tool={tool}
                      isActive={activeId === tool.name}
                      onHover={(next) => setHoverId(next?.name ?? null)}
                      onFocus={(next) => setFocusId(next.name)}
                      onBlur={(next) =>
                        setFocusId((current) =>
                          current === next.name ? null : current,
                        )
                      }
                      onTap={handleTap}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
