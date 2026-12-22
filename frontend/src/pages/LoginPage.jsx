import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import { ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to sign in. Verify your email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (type = 'student') => {
    const isPro = type === 'working_professional';
    const demoEmail = isPro ? 'priya.pro@byteforce.edu' : 'alex.developer@byteforce.edu';
    const demoPass = 'Password123!';
    setEmail(demoEmail);
    setPassword(demoPass);
    setLoading(true);
    setError('');
    try {
      try {
        await login(demoEmail, demoPass);
      } catch (loginErr) {
        if (loginErr.response?.status === 401) {
          await register(
            isPro
              ? {
                  user_type: 'working_professional',
                  name: 'Priya Sharma',
                  email: demoEmail,
                  password: demoPass,
                  company: 'TechNova Solutions',
                  current_role: 'Software Developer',
                  experience_years: 3,
                  industry: 'IT / Software',
                  career_interest: 'AI/ML Engineer'
                }
              : {
                  user_type: 'student',
                  name: 'Alex Developer',
                  email: demoEmail,
                  password: demoPass,
                  college: 'MIT College of Engineering',
                  degree: 'B.Tech Computer Science',
                  semester: 'Semester 6',
                  graduation_year: 2026,
                  career_interest: 'Java Developer'
                }
          );
        } else {
          throw loginErr;
        }
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#1D2629] flex flex-col">
      {/* Minimal Top Bar */}
      <div className="h-14 border-b border-[#D8D5CC] px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-6 h-6 bg-[#1D2629] text-[#FCFBF8] font-mono text-[11px] font-semibold rounded-md">
            SP
          </span>
          <span className="font-display font-bold text-[15px] text-[#1D2629]">
            StudentPulse <span className="font-mono text-[11px] font-medium text-[#C4663E]">AI</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link to="/register" className="font-mono text-[12px] text-[#5A656A] hover:text-[#1D2629]">
            Create account →
          </Link>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 paper-card-offset overflow-hidden">
          {/* Left Editorial Summary */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between p-8 bg-[#EAE7DF] border-r border-[#D8D5CC]">
            <div className="space-y-4">
              <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#C4663E]">
                Evidence → Insight → Action
              </p>
              <h1 className="font-display font-bold text-2xl leading-snug text-[#1D2629]">
                Sign in to your readiness workspace.
              </h1>
              <p className="text-[13px] leading-relaxed text-[#5A656A]">
                Review verified MCQ scores, inspect prioritised P0–P2 skill deltas, and execute your dated action roadmap.
              </p>
            </div>

            <div className="pt-6 border-t border-[#D8D5CC] space-y-2 font-mono text-[11px] text-[#5A656A]">
              <div className="flex justify-between"><span>Track 01</span><span className="text-[#1D2629]">Student</span></div>
              <div className="flex justify-between"><span>Track 02</span><span className="text-[#1D2629]">Working Professional</span></div>
              <div className="flex justify-between"><span>Built by</span><span className="text-[#1D2629]">Team Null Pointer</span></div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 bg-[#FCFBF8]">
            <div className="mb-6">
              <span className="mono-label">AUTH · SIGN IN</span>
              <h2 className="font-display font-bold text-xl text-[#1D2629] mt-1">Welcome back</h2>
            </div>

            {error && (
              <div className="mb-5 p-3 border border-[#C4663E]/50 bg-[#F4E5DC] text-[#8C4325] text-xs rounded-md flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mono-label mb-1.5" htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  required
                  className="input-field"
                />
              </div>

              <div>
                <label className="block mono-label mb-1.5" htmlFor="login-password">Password</label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="input-field !pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A656A] hover:text-[#1D2629]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full !py-2.5 font-mono !text-xs">
                <span>{loading ? 'Authenticating...' : 'Open Readiness View'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-[#D8D5CC] space-y-2.5">
              <span className="mono-label block">Quick Demo Profiles</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('student')}
                  disabled={loading}
                  className="btn-secondary !py-2 !text-[11px] font-mono"
                >
                  Student Demo →
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('working_professional')}
                  disabled={loading}
                  className="btn-secondary !py-2 !text-[11px] font-mono"
                >
                  Working Pro Demo →
                </button>
              </div>
            </div>

            <p className="mt-6 text-[12px] text-[#5A656A]">
              New here?{' '}
              <Link to="/register" className="text-[#C4663E] font-semibold hover:underline">
                Create a Student or Working Professional account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
