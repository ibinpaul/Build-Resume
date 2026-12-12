import { useState } from 'react';
import { FileText, Github, LayoutGrid, LogOut, Menu, Settings, UserRound, X } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const links = [
  ['/dashboard', 'Dashboard', LayoutGrid],
  ['/profile', 'Master profile', UserRound],
  ['/builder', 'Builder', FileText],
  ['/integrations', 'Integrations', Github],
  ['/settings', 'Settings', Settings],
];

export function WorkspaceLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [expandedPath, setExpandedPath] = useState(null);
  const open = expandedPath === pathname;

  return (
    <div className="workspace">
      <a className="skip-link" href="#workspace-main">Skip to content</a>
      <aside className="workspace-sidebar">
        <div className="workspace-brand">
          <NavLink to="/dashboard" className="brand"><FileText size={20} aria-hidden />Build-Resume</NavLink>
          <button className="mobile-menu icon-button" aria-label={open ? 'Close navigation' : 'Open navigation'}
            aria-expanded={open} aria-controls="workspace-navigation"
            onClick={() => setExpandedPath(open ? null : pathname)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <div id="workspace-navigation" className={open ? 'workspace-nav is-open' : 'workspace-nav'}>
          <nav aria-label="Workspace">
            {links.map(([to, label, Icon]) => (
              <NavLink key={to} to={to} onClick={() => setExpandedPath(null)}>
                <Icon size={18} aria-hidden />{label}
              </NavLink>
            ))}
          </nav>
          <div className="workspace-account">
            <span className="account-name">{user.fullName || user.email}</span>
            <button className="icon-button" onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>
      <main id="workspace-main" className="workspace-main" tabIndex={-1}><Outlet /></main>
    </div>
  );
}
