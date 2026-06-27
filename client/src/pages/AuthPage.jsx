import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Sparkles, Mail, Lock, User, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password states
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email.');
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setResetSent(true);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background text-textPrimary flex flex-col justify-center items-center relative overflow-hidden font-sans px-4">
      {/* Background gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-primary/10 rounded-full blur-[140px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-accent/10 rounded-full blur-[140px] pointer-events-none animate-pulse" />

      {/* Floating Logo */}
      <div className="flex items-center gap-2 cursor-pointer mb-8" onClick={() => navigate('/')}>
        <div className="p-2 rounded-xl bg-gradient-to-tr from-primary to-accent shadow-glow flex items-center justify-center">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-white to-textMuted bg-clip-text text-transparent">
          QueryMind <span className="text-primary font-extrabold text-sm align-super">AI</span>
        </span>
      </div>

      {/* Form Container Card */}
      <div className="w-full max-w-md glass-card rounded-2xl border border-white/5 shadow-2xl p-8 relative overflow-hidden">
        
        {/* Dynamic header */}
        <div className="mb-8 text-center">
          {forgotMode ? (
            <>
              <h2 className="font-display font-bold text-2xl tracking-tight mb-2">Reset Password</h2>
              <p className="text-xs text-textMuted">We will send reset instructions to your registered email address.</p>
            </>
          ) : isLogin ? (
            <>
              <h2 className="font-display font-bold text-2xl tracking-tight mb-2">Welcome Back</h2>
              <p className="text-xs text-textMuted">Log in to manage database connections and generate SQL.</p>
            </>
          ) : (
            <>
              <h2 className="font-display font-bold text-2xl tracking-tight mb-2">Create Account</h2>
              <p className="text-xs text-textMuted">Start querying your databases in natural language today.</p>
            </>
          )}
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-danger/10 border border-danger/25 text-danger text-xs font-semibold text-center">
            {error}
          </div>
        )}

        {forgotMode ? (
          resetSent ? (
            <div className="text-center py-6">
              <div className="h-12 w-12 rounded-full bg-success/10 text-success border border-success/20 flex items-center justify-center mx-auto mb-4">
                <Mail className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg mb-2">Instructions Sent</h3>
              <p className="text-xs text-textMuted max-w-xs mx-auto mb-6">If the email is registered, instructions to securely reset your password should arrive shortly.</p>
              <button 
                onClick={() => { setForgotMode(false); setResetSent(false); }}
                className="text-xs text-primary hover:text-primary-light font-semibold transition-colors"
              >
                Back to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-2">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-textMuted">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input 
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-background border border-white/5 focus:outline-none focus:border-primary text-sm transition-all"
                    placeholder="Enter your email address"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent font-semibold text-white shadow-glow hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                {loading ? 'Processing...' : 'Send Reset Link'}
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="text-center mt-6">
                <button 
                  type="button"
                  onClick={() => setForgotMode(false)}
                  className="text-xs text-textMuted hover:text-white transition-colors"
                >
                  Back to Login
                </button>
              </div>
            </form>
          )
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-textMuted mb-2">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-textMuted">
                    <User className="h-4 w-4" />
                  </span>
                  <input 
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-background border border-white/5 focus:outline-none focus:border-primary text-sm transition-all"
                    placeholder="Enter your full name"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-textMuted mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-textMuted">
                  <Mail className="h-4 w-4" />
                </span>
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-background border border-white/5 focus:outline-none focus:border-primary text-sm transition-all"
                  placeholder="Enter your email address"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-textMuted">Password</label>
                {isLogin && (
                  <button 
                    type="button" 
                    onClick={() => { setForgotMode(true); setError(''); }}
                    className="text-[10px] text-primary hover:text-primary-light font-semibold transition-colors"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-textMuted">
                  <Lock className="h-4 w-4" />
                </span>
                <input 
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-background border border-white/5 focus:outline-none focus:border-primary text-sm transition-all"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-textMuted hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent font-semibold text-white shadow-glow hover:opacity-90 transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : isLogin ? 'Sign In' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="text-center mt-6">
              <button 
                type="button"
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-xs text-textMuted hover:text-white transition-colors"
              >
                {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
