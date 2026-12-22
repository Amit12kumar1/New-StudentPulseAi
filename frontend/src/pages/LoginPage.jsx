import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import { ArrowRight, GraduationCap, Briefcase, User } from 'lucide-react';

const LoginPage = () => {
  const [identifier, setIdentifier] = useState('');
  const [userType, setUserType] = useState('student');
  const [loading, setLoading] = useState(false);
  const { simpleLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await simpleLogin(identifier.trim() || 'Guest User', userType);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (type) => {
    const id = type === 'working_professional' ? 'Priya Sharma' : 'Alex Developer';
    setUserType(type);
    setIdentifier(id);
    setLoading(true);
    try {
      await simpleLogin(id, type);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#1D2629] flex flex-col">
      {/* Minimal Top Bar */}
      <div className="h-14 border-b border-[#D8D5CC] px-6 flex items-center justify-between bg-[#FCFBF8]">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-7 h-7 bg-[#1D2629] text-[#FCFBF8] font-mono text-xs font-bold rounded-md">
            SP
          </span>
          <span className="font-display font-bold text-base text-[#1D2629]">
            StudentPulse <span className="text-[#C4663E]">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/landing" className="text-sm font-medium text-[#5A656A] hover:text-[#1D2629] hidden sm:inline">
            About project
          </Link>
          <ThemeToggle />
        </div>
      </div>

      {/* Centered Simple Login Card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md paper-card-offset p-6 sm:p-8 bg-[#FCFBF8] space-y-6">
          <div className="space-y-1.5 text-center">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1D2629]">
              Welcome to StudentPulse AI
            </h1>
            <p className="text-sm text-[#5A656A]">
              Enter any User ID, name, or email to open your dashboard instantly.
            </p>
          </div>

          {/* Track Toggle */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setUserType('student')}
              className={`py-2.5 px-3 rounded-lg border text-sm font-semibold flex items-center justify-center gap-2 ${
                userType === 'student'
                  ? 'bg-[#E2EFEA] border-[#B7D5CB] text-[#2F6F5E]'
                  : 'bg-[#FFFFFF] border-[#D8D5CC] text-[#5A656A] hover:text-[#1D2629]'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Student</span>
            </button>
            <button
              type="button"
              onClick={() => setUserType('working_professional')}
              className={`py-2.5 px-3 rounded-lg border text-sm font-semibold flex items-center justify-center gap-2 ${
                userType === 'working_professional'
                  ? 'bg-[#E2EFEA] border-[#B7D5CB] text-[#2F6F5E]'
                  : 'bg-[#FFFFFF] border-[#D8D5CC] text-[#5A656A] hover:text-[#1D2629]'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Working Pro</span>
            </button>
          </div>

          {/* Single-Field Instant Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#1D2629] mb-1.5" htmlFor="simple-id">
                User ID / Name / Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#5A656A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="simple-id"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. 2628mca0163, amit, or you@email.com"
                  autoFocus
                  className="input-field !pl-10 !py-3"
                />
              </div>
              <p className="text-xs text-[#5A656A] mt-1.5">
                No password required — any ID opens your workspace immediately.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-accent w-full !py-3 !text-base font-semibold"
            >
              <span>{loading ? 'Opening...' : 'Open Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* One-Click Demo Options */}
          <div className="pt-4 border-t border-[#E6E3DB] space-y-2.5">
            <span className="text-xs font-semibold text-[#5A656A] block text-center">
              Or try a demo profile
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('student')}
                disabled={loading}
                className="btn-secondary !py-2 !text-xs"
              >
                Demo Student
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('working_professional')}
                disabled={loading}
                className="btn-secondary !py-2 !text-xs"
              >
                Demo Pro
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-[#5A656A]">
            Team Null Pointer ·{' '}
            <Link to="/register" className="text-[#C4663E] font-semibold hover:underline">
              Full registration
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
