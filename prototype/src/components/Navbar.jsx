import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { useStore } from '../context/StoreContext';

const links = [
  { to: '/dashboard', label: 'Dashboard', demo: 'nav-dashboard' },
  { to: '/circles', label: 'My Circles', demo: 'nav-circles' },
  { to: '/sessions', label: 'Sessions', demo: 'nav-sessions' },
  { to: '/reports', label: 'Reports', demo: 'nav-reports' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { openNewCircle } = useStore();
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="nav-wrap">
      <nav className="nav" aria-label="Main">
        <Link to="/" aria-label="AlgoCircles home"><Logo /></Link>
        <button className="nav-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span /><span /><span />
        </button>
        <div className={`nav-links ${open ? 'open' : ''}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} data-demo={l.demo} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.label}
            </NavLink>
          ))}
          <button className="btn btn-red btn-sm" data-demo="new-circle" onClick={openNewCircle}>New circle</button>
        </div>
      </nav>
    </header>
  );
}
