import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { chapters, property } from "../data/site.js";

export default function Navigation({ activeId }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <>
      <header className="site-header">
      <a className="wordmark" href="#home" aria-label={`${property.name} home`} onClick={closeMenu}>
        <span className="wordmark__monogram">A</span>
        <span>
          <strong>{property.name}</strong>
          <small>{property.descriptor}</small>
        </span>
      </a>

      <nav className="site-nav" aria-label="Primary navigation">
        <div className="site-nav__panel">
          {chapters.slice(0, 5).map((item) => (
            <a
              key={item.id}
              className={activeId === item.id ? "is-active" : ""}
              href={`#${item.id}`}
              onClick={closeMenu}
            >
              <span>{item.number}</span>
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <a className="header-cta" href="#contact">
        Private viewing
        <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
      </a>

      <button
        className="menu-button"
        type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        title={open ? "Close navigation" : "Open navigation"}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>

      </header>

      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <div className="mobile-nav__panel">
            {chapters.slice(0, 5).map((item) => (
              <a
                key={item.id}
                className={activeId === item.id ? "is-active" : ""}
                href={`#${item.id}`}
                onClick={closeMenu}
              >
                <span>{item.number}</span>
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
