import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { Bot, Eye, EyeOff, LogIn, UserPlus, ArrowRight, CheckCircle } from 'lucide-react';

type Mode = 'login' | 'register';

export default function LoginPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState<Mode>('login');

  // Login state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPassword2, setRegPassword2] = useState('');

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(loginUsername, loginPassword);
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (regPassword !== regPassword2) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await apiService.register({
        username: regUsername,
        email: regEmail,
        first_name: regFirstName,
        last_name: regLastName,
        password: regPassword,
        password2: regPassword2,
      });
      setSuccess('Account created! Please log in.');
      setMode('login');
      setLoginUsername(regUsername);
    } catch (err: any) {
      const data = err?.response?.data;
      if (data) {
        const msgs = Object.values(data).flat().join(' ');
        setError(msgs || 'Registration failed. Please try again.');
      } else {
        setError('Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '12px 14px',
    color: 'white',
    fontSize: '14px',
    outline: 'none',
    transition: 'border 0.2s',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '11px',
    fontWeight: 700,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    display: 'block',
    marginBottom: '6px',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: '#060b14',
        fontFamily: "'Outfit', sans-serif",
      }}
    >
      {/* ── Left Panel: Branding ── */}
      <div
        style={{
          flex: 1,
          background: 'linear-gradient(135deg, #0a0e17 0%, #0f1f3d 50%, #071428 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          padding: '60px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background glow effects */}
        <div style={{
          position: 'absolute', top: '-100px', left: '-100px',
          width: '400px', height: '400px',
          background: 'radial-gradient(circle, rgba(0,255,136,0.08) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute', bottom: '-80px', right: '-80px',
          width: '350px', height: '350px',
          background: 'radial-gradient(circle, rgba(56,189,248,0.06) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '48px' }}>
          <div style={{
            width: '44px', height: '44px',
            background: 'linear-gradient(135deg, #00ff88, #00d4ff)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bot size={24} color="#000" />
          </div>
          <span style={{ fontSize: '20px', fontWeight: 800, color: 'white' }}>SupportAI</span>
        </div>

        {/* Hero Text */}
        <h1 style={{ fontSize: '42px', fontWeight: 800, color: 'white', lineHeight: 1.2, marginBottom: '20px' }}>
          AI-Powered<br />
          <span style={{ background: 'linear-gradient(90deg, #00ff88, #00d4ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Customer Support
          </span>
        </h1>
        <p style={{ fontSize: '16px', color: '#64748b', lineHeight: 1.7, maxWidth: '380px', marginBottom: '48px' }}>
          Get instant AI-assisted support for billing, technical issues, account management and more.
          Track your tickets in real-time.
        </p>

        {/* Feature pills */}
        {[
          'AI auto-classification of every ticket',
          'Real-time conversation history',
          'Priority escalation tracking',
          'Instant expert agent assignment',
        ].map((feat) => (
          <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <CheckCircle size={16} color="#00ff88" />
            <span style={{ fontSize: '14px', color: '#94a3b8' }}>{feat}</span>
          </div>
        ))}
      </div>

      {/* ── Right Panel: Auth Form ── */}
      <div
        style={{
          width: '460px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '60px 48px',
          background: '#0a0e17',
          borderLeft: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Tab switcher */}
        <div style={{
          display: 'flex',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '10px',
          padding: '4px',
          marginBottom: '36px',
        }}>
          {(['login', 'register'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(''); setSuccess(''); }}
              style={{
                flex: 1,
                padding: '10px',
                background: mode === m ? '#00ff88' : 'transparent',
                color: mode === m ? '#000' : '#64748b',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: '13px',
                transition: '0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              {m === 'login' ? <LogIn size={14} /> : <UserPlus size={14} />}
              {m === 'login' ? 'Log In' : 'Register'}
            </button>
          ))}
        </div>

        {/* Error / Success banners */}
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '12px 14px', marginBottom: '20px', color: '#f87171', fontSize: '13px' }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{ background: 'rgba(0,255,136,0.08)', border: '1px solid rgba(0,255,136,0.3)', borderRadius: '8px', padding: '12px 14px', marginBottom: '20px', color: '#00ff88', fontSize: '13px' }}>
            {success}
          </div>
        )}

        {/* ── LOGIN FORM ── */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'white', margin: '0 0 6px 0' }}>Welcome back</h2>
              <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Sign in to manage your support tickets</p>
            </div>

            <div>
              <label style={labelStyle}>Username</label>
              <input type="text" required value={loginUsername} onChange={(e) => setLoginUsername(e.target.value)} placeholder="your_username" style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'} required
                  value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••" style={{ ...inputStyle, paddingRight: '44px' }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} style={{
              background: loading ? '#1a2a1a' : 'linear-gradient(90deg, #00ff88, #00d4aa)',
              color: '#000', border: 'none', borderRadius: '8px', padding: '13px',
              fontSize: '14px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              transition: '0.2s', width: '100%',
            }}>
              {loading ? 'Signing in...' : (<><LogIn size={16} /> Sign In <ArrowRight size={16} /></>)}
            </button>

            <p style={{ fontSize: '12px', color: '#475569', textAlign: 'center' }}>
              Agent or admin?{' '}
              <span style={{ color: '#00ff88', cursor: 'pointer' }} onClick={() => { setLoginUsername('admin'); setLoginPassword('admin_secure_123'); }}>
                Use demo credentials
              </span>
            </p>
          </form>
        )}

        {/* ── REGISTER FORM ── */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 700, color: 'white', margin: '0 0 6px 0' }}>Create account</h2>
              <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Register to submit and track support tickets</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>First Name</label>
                <input type="text" required value={regFirstName} onChange={(e) => setRegFirstName(e.target.value)} style={inputStyle} placeholder="John" />
              </div>
              <div>
                <label style={labelStyle}>Last Name</label>
                <input type="text" required value={regLastName} onChange={(e) => setRegLastName(e.target.value)} style={inputStyle} placeholder="Doe" />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Email</label>
              <input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} style={inputStyle} placeholder="john@example.com" />
            </div>

            <div>
              <label style={labelStyle}>Username</label>
              <input type="text" required value={regUsername} onChange={(e) => setRegUsername(e.target.value)} style={inputStyle} placeholder="johndoe" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Password</label>
                <input type="password" required value={regPassword} onChange={(e) => setRegPassword(e.target.value)} style={inputStyle} placeholder="••••••••" />
              </div>
              <div>
                <label style={labelStyle}>Confirm</label>
                <input type="password" required value={regPassword2} onChange={(e) => setRegPassword2(e.target.value)} style={inputStyle} placeholder="••••••••" />
              </div>
            </div>

            <button type="submit" disabled={loading} style={{
              background: loading ? '#1a2a1a' : 'linear-gradient(90deg, #00ff88, #00d4aa)',
              color: '#000', border: 'none', borderRadius: '8px', padding: '13px',
              fontSize: '14px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              transition: '0.2s', width: '100%',
            }}>
              {loading ? 'Creating account...' : (<><UserPlus size={16} /> Create Account <ArrowRight size={16} /></>)}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
