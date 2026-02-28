import { useState } from 'react';
import { Shield, Lock, User, Eye, EyeOff, Activity, Mail, UserPlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface LoginPageProps {
  onLogin: () => void;
}

const LoginPage = ({ onLogin }: LoginPageProps) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (mode === 'register') {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName || email },
            emailRedirectTo: window.location.origin,
          },
        });
        if (signUpError) {
          setError(signUpError.message);
        } else {
          setSuccess('Registration successful! Please check your email to verify your account.');
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError(signInError.message);
        } else {
          onLogin();
        }
      }
    } catch (err) {
      setError('Unable to connect to the server. Please try again in a moment.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'var(--gradient-hero)' }}>
      
      {/* Animated background grid */}
      <div className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--primary)/0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)/0.3) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }} />
      
      {/* Floating orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full blur-3xl opacity-10"
        style={{ background: 'hsl(var(--primary))' }} />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full blur-3xl opacity-10"
        style={{ background: 'hsl(var(--accent))' }} />

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Logo */}
        <div className="text-center mb-8 animate-fade-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4"
            style={{ background: 'hsl(var(--primary)/0.15)', border: '1px solid hsl(var(--primary)/0.4)', boxShadow: 'var(--glow-primary)' }}>
            <Activity className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight glow-text text-primary">SmartTraffic OS</h1>
          <p className="text-muted-foreground text-sm mt-1">Intelligent Traffic Management System v2.0</p>
        </div>

        {/* Card */}
        <div className="animate-fade-up glass-panel p-8"
          style={{ animationDelay: '0.1s', boxShadow: 'var(--shadow-elevated)' }}>
          
          {/* Mode selector */}
          <div className="flex gap-2 mb-6 p-1 rounded-lg bg-muted">
            {(['login', 'register'] as const).map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); setSuccess(''); }}
                className="flex-1 py-2 px-4 rounded-md text-sm font-medium capitalize transition-all duration-200"
                style={{
                  background: mode === m ? 'hsl(var(--primary))' : 'transparent',
                  color: mode === m ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
                  boxShadow: mode === m ? 'var(--glow-primary)' : 'none',
                }}>
                {m === 'login' ? '🔐 Login' : '📝 Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Display Name (register only) */}
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Display Name
                </label>
                <div className="relative">
                  <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    className="w-full pl-10 pr-4 py-3 rounded-lg text-sm outline-none transition-all duration-200"
                    style={{
                      background: 'hsl(var(--input))',
                      border: '1px solid hsl(var(--border))',
                      color: 'hsl(var(--foreground))',
                    }}
                    onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                    onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-lg text-sm outline-none transition-all duration-200"
                  style={{
                    background: 'hsl(var(--input))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--foreground))',
                  }}
                  onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                  onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-10 py-3 rounded-lg text-sm outline-none transition-all duration-200"
                  style={{
                    background: 'hsl(var(--input))',
                    border: '1px solid hsl(var(--border))',
                    color: 'hsl(var(--foreground))',
                  }}
                  onFocus={e => e.target.style.borderColor = 'hsl(var(--primary))'}
                  onBlur={e => e.target.style.borderColor = 'hsl(var(--border))'}
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg text-xs"
                style={{ background: 'hsl(var(--destructive)/0.1)', border: '1px solid hsl(var(--destructive)/0.4)', color: 'hsl(var(--destructive))' }}>
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 rounded-lg text-xs"
                style={{ background: 'hsl(142 76% 36% / 0.1)', border: '1px solid hsl(142 76% 36% / 0.4)', color: 'hsl(142 76% 36%)' }}>
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-semibold text-sm transition-all duration-200 mt-2"
              style={{
                background: loading ? 'hsl(var(--muted))' : 'hsl(var(--primary))',
                color: loading ? 'hsl(var(--muted-foreground))' : 'hsl(var(--primary-foreground))',
                boxShadow: loading ? 'none' : 'var(--glow-primary)',
              }}>
              {loading
                ? '⏳ Please wait...'
                : mode === 'login'
                  ? '🔐 Sign In'
                  : '📝 Create Account'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-border/50 flex items-center gap-2">
            <Shield className="w-3 h-3 text-success" />
            <p className="text-xs text-muted-foreground">Secured · Role-Based Access Control · v2.0</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
