import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, MessageSquare, Calendar, Settings, LogOut, UserCog, FileText, LifeBuoy } from 'lucide-react';
import { useAuthStore } from '../../app/store/auth.store.js';
import { logoutApi } from '../../features/auth/api/auth.api.js';
import RecruiterProfileModal from '../../features/auth/components/RecruiterProfileModal.jsx';
import { useLayoutShell } from '../../app/layouts/LayoutShellContext.jsx';

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/jobs', icon: Briefcase, label: 'Jobs' },
  { to: '/offers', icon: FileText, label: 'Offers' },
  { to: '/messages', icon: MessageSquare, label: 'Messages' },
  { to: '/support', icon: LifeBuoy, label: 'Support' },
  { to: '/schedule', icon: Calendar, label: 'Schedule' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const st = {
  sidebar: {
    width: 148,
    minHeight: '100vh',
    background: 'var(--bg-sidebar)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '0 0 24px 0',
    flexShrink: 0,
  },
  logo: { padding: '24px 20px 32px' },
  nav: { flex: 1, display: 'flex', flexDirection: 'column', gap: 2, padding: '0 10px' },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 500,
    color: 'var(--text-secondary)',
    transition: 'all 0.15s',
  },
  activeLink: { background: 'rgba(109,40,217,0.12)', color: 'var(--accent-purple)' },
  userWrap: { margin: '0 10px', position: 'relative' },
  user: {
    padding: '12px',
    borderRadius: 10,
    background: 'var(--bg-secondary)',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    cursor: 'pointer',
    transition: 'background 0.15s',
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    background: 'var(--accent-purple)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    fontWeight: 600,
    flexShrink: 0,
    overflow: 'hidden',
  },
  userName: { fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  userRole: { fontSize: 11, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  popover: {
    position: 'absolute',
    bottom: '110%',
    left: 0,
    right: 0,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0 -8px 24px rgba(0,0,0,0.4)',
    zIndex: 200,
  },
  popItem: (danger) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '11px 14px',
    fontSize: 13,
    cursor: 'pointer',
    color: danger ? '#ef4444' : 'var(--text-primary)',
    background: 'transparent',
    border: 'none',
    width: '100%',
    textAlign: 'left',
  }),
};

const initials = (name = '') => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'GC';

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { isMobile, mobileNavOpen, closeMobileNav } = useLayoutShell();
  const [popOpen, setPopOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const popRef = useRef(null);

  const displayName = user?.name || user?.companyName || 'Recruiter';
  const companyName = user?.companyName || user?.role || '';
  const companyLogo = user?.companyLogo;

  useEffect(() => {
    const handler = (e) => {
      if (popRef.current && !popRef.current.contains(e.target)) setPopOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!isMobile || !mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMobile, mobileNavOpen]);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      /* ignore */
    }
    logout();
    closeMobileNav();
    navigate('/login');
  };

  const linkClose = () => {
    if (isMobile) closeMobileNav();
  };

  const sidebarStyle = isMobile
    ? {
        ...st.sidebar,
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: 'min(280px, 88vw)',
        maxWidth: '100%',
        zIndex: 500,
        transform: mobileNavOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.22s ease',
        boxShadow: mobileNavOpen ? '8px 0 40px rgba(15,23,42,0.18)' : 'none',
        borderRight: '1px solid var(--border)',
      }
    : st.sidebar;

  return (
    <>
      {isMobile && mobileNavOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={closeMobileNav}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 499,
            border: 'none',
            padding: 0,
            margin: 0,
            cursor: 'pointer',
            background: 'rgba(15,23,42,0.45)',
            backdropFilter: 'blur(2px)',
          }}
        />
      )}

      <aside style={sidebarStyle}>
        <div style={st.logo}>
          <img src="/images/logo.png" alt="GoCareer" style={{ width: isMobile ? 120 : 110, display: 'block' }} />
        </div>

        <nav style={st.nav}>
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={linkClose}
              style={({ isActive }) => ({ ...st.link, ...(isActive ? st.activeLink : {}) })}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={st.userWrap} ref={popRef}>
          {popOpen && (
            <div style={st.popover}>
              <button
                style={st.popItem(false)}
                onClick={() => {
                  setPopOpen(false);
                  setShowProfile(true);
                  if (isMobile) closeMobileNav();
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-secondary)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <UserCog size={15} /> Edit Profile
              </button>
              <div style={{ height: 1, background: 'var(--border)', margin: '0 10px' }} />
              <button
                style={st.popItem(true)}
                onClick={handleLogout}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(239,68,68,0.08)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}

          <div
            style={st.user}
            onClick={() => setPopOpen((o) => !o)}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-card-hover)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--bg-secondary)')}
          >
            <div style={st.avatar}>
              {companyLogo ? (
                <img src={companyLogo} alt="logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                initials(displayName)
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={st.userName}>{displayName}</div>
              <div style={st.userRole}>{companyName}</div>
            </div>
          </div>
        </div>
      </aside>

      {showProfile && <RecruiterProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
}
