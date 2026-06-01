import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const { pathname }     = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  const navLink = (to, label) => (
    <Link
      to={to}
      style={{
        color: pathname === to ? 'var(--accent-h)' : 'var(--txt-muted)',
        textDecoration: 'none',
        fontSize: '.88rem',
        fontWeight: 600,
        letterSpacing: '.03em',
        padding: '.35rem .7rem',
        borderRadius: '6px',
        background: pathname === to ? 'rgba(91,106,240,.12)' : 'transparent',
        transition: 'all .2s',
      }}
    >
      {label}
    </Link>
  );

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(10,10,15,.85)',
      backdropFilter: 'blur(14px)',
      borderBottom: '1.5px solid var(--border)',
      padding: '0 2rem',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: '58px',
    }}>
      <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '.5rem' }}>
        <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--txt)', letterSpacing: '-.02em' }}>
          Prime<span style={{ color: 'var(--accent)' }}>trade</span>
        </span>
        <span style={{ fontFamily: 'var(--mono)', fontSize: '.65rem', color: 'var(--txt-muted)', background: 'var(--surface2)', padding: '.15rem .45rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
          TASKS
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '.4rem' }}>
        {navLink('/dashboard', 'Dashboard')}
        {navLink('/tasks', 'Tasks')}
        {user?.role === 'admin' && navLink('/admin', 'Admin')}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '.82rem', fontWeight: 700 }}>{user?.name}</div>
          <div style={{ fontSize: '.7rem', color: 'var(--txt-muted)', fontFamily: 'var(--mono)' }}>
            {user?.role}
          </div>
        </div>
        <button className="btn-ghost" onClick={handleLogout} style={{ padding: '.4rem .85rem', fontSize: '.82rem' }}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
