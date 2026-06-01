import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';

const Login = () => {
  const { login, loading } = useAuth();
  const navigate            = useNavigate();
  const { toast, show }     = useToast();
  const [form, setForm]     = useState({ email: '', password: '' });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form);
    if (result.success) {
      navigate('/dashboard');
    } else {
      show(result.message, 'error');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <Toast toast={toast} />

      {/* Background glow */}
      <div style={{ position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)',
        width: '600px', height: '300px', background: 'radial-gradient(ellipse, rgba(91,106,240,.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="fade-in" style={{ width: '100%', maxWidth: '420px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-.03em' }}>
            Prime<span style={{ color: 'var(--accent)' }}>trade</span>
          </h1>
          <p style={{ color: 'var(--txt-muted)', marginTop: '.4rem', fontSize: '.9rem' }}>
            Sign in to your account
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="you@example.com"
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '.5rem', padding: '.8rem' }} disabled={loading}>
              {loading ? <span className="spinner" /> : 'Sign In'}
            </button>
          </form>

          <hr className="divider" />

          <p style={{ textAlign: 'center', fontSize: '.85rem', color: 'var(--txt-muted)' }}>
            No account?{' '}
            <Link to="/register" style={{ color: 'var(--accent-h)', textDecoration: 'none', fontWeight: 600 }}>
              Register here
            </Link>
          </p>
        </div>

        {/* Demo credentials hint */}
        <div style={{ marginTop: '1.2rem', padding: '.9rem 1.1rem', background: 'var(--surface)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', fontFamily: 'var(--mono)', fontSize: '.75rem', color: 'var(--txt-muted)', lineHeight: 1.8 }}>
          <div style={{ color: 'var(--txt)', marginBottom: '.3rem', fontFamily: 'var(--sans)', fontWeight: 600, fontSize: '.8rem' }}>Demo credentials</div>
          <div>Admin → admin@primetrade.ai / Admin@123</div>
          <div>User  → shankar@example.com / User@123</div>
        </div>
      </div>
    </div>
  );
};

export default Login;
