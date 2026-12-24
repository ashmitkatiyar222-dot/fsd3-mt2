import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard' },
  { path: '/events', label: 'Manage Events' },
  { path: '/register', label: 'Student Registration' },
  { path: '/registrations', label: 'View Registrations' },
];

export default function Navbar({ currentPath, onNavigate }) {
  const headerRef = useRef(null);
  const innerRef = useRef(null);
  const menuRef = useRef(null);
  const [isWide, setIsWide] = useState(true);
  const [fallbackOpen, setFallbackOpen] = useState(false);

  const supportsPopover =
    typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

  useLayoutEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return undefined;

    let rafId = 0;

    const measure = () => {
      const wasOpen = supportsPopover && menu.matches(':popover-open');
      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      menu.removeAttribute('popover');

      const fits = inner.scrollWidth <= inner.clientWidth;

      if (fits) {
        header.classList.add('is-wide');
        menu.removeAttribute('popover');
        setIsWide(true);
        setFallbackOpen(false);
      } else {
        header.classList.remove('is-wide');
        if (supportsPopover) {
          menu.setAttribute('popover', 'auto');
          if (wasOpen) {
            try {
              menu.showPopover();
            } catch {
              // ignore if already open or detached
            }
          }
        }
        setIsWide(false);
      }

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    measure();
    let lastHeaderWidth = header.clientWidth;

    const observer = new ResizeObserver(() => {
      const currentWidth = header.clientWidth;
      if (header.classList.contains('is-wide') || currentWidth > lastHeaderWidth) {
        measure();
      }
      lastHeaderWidth = currentWidth;
    });

    observer.observe(header);
    observer.observe(menu);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [supportsPopover]);

  useEffect(() => {
    if (isWide) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && fallbackOpen) {
        setFallbackOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWide, fallbackOpen]);

  const handleLinkClick = (event, path) => {
    event.preventDefault();
    onNavigate(path);

    const menu = menuRef.current;
    if (!isWide) {
      if (supportsPopover && menu?.matches(':popover-open')) {
        menu.hidePopover();
      } else {
        setFallbackOpen(false);
      }
    }
  };

  const menuClassName = [
    'site-menu',
    !isWide && !supportsPopover && !fallbackOpen ? 'is-fallback-hidden' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header ref={headerRef} className={`site-header${isWide ? ' is-wide' : ''}`}>
      <div ref={innerRef} className="header-inner">
        <a
          className="site-logo"
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
        >
          <span className="site-logo-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="2" />
              <path d="M3 10h18" stroke="currentColor" strokeWidth="2" />
              <path d="M8 3v4M16 3v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="site-logo-text">
            <span>CampusEvents</span>
            <span className="site-logo-sub">Registration Portal</span>
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <button
            className="menu-button"
            type="button"
            aria-controls="site-menu"
            {...(supportsPopover
              ? { popoverTarget: 'site-menu', popoverTargetAction: 'toggle' }
              : {
                  'aria-expanded': fallbackOpen,
                  onClick: () => setFallbackOpen((prev) => !prev),
                })}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span>Menu</span>
          </button>

          <ul id="site-menu" ref={menuRef} className={menuClassName}>
            {NAV_ITEMS.map((item) => {
              const isCurrent = currentPath === item.path;
              return (
                <li key={item.path}>
                  <a
                    href={item.path}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(e) => handleLinkClick(e, item.path)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
