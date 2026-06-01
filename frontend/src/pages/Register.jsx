import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Toast from '../components/Toast';
import { useToast } from '../hooks/useToast';

const Register = () => {
  const { register, loading } = useAuth();
  const navigate               = useNavigate();
  const { toast, show }        = useToast();
  const [form, setForm]        = useState({ name: '', email: '', password: '' });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      show('Password must be at least 6 characters', 'error');
      return;
    }
    const result = await register(form);
    if (result.success) {
      navigate('/dashboard');
    } else {
      show(result.message, 'error');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <Toast toast={toast} />

      <div style={{ position: 'fixed', top: '20%', left: '50%', transform: 'translateX(-50%)',
        width: '600px', height: '300px', background: 'radial-gradient(ellipse, rgba(91,106,240,.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="fade-in" style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-.03em' }}>
            Prime<span style={{ color: 'var(--accent)' }}>trade</span>
          </h1>
          <p style={{ color: 'var(--txt-muted)', marginTop: '.4rem', fontSize: '.9rem' }}>
            Create a new account
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="Shankar Dev"
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                placeholder="Min. 6 characters"
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '.5rem', padding: '.8rem' }} disabled={loading}>
              {loading ? <span className="spinner" /> : 'Create Account'}
            </button>
          </form>

          <hr className="divider" />

          <p style={{ textAlign: 'center', fontSize: '.85rem', color: 'var(--txt-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-h)', textDecoration: 'none', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
