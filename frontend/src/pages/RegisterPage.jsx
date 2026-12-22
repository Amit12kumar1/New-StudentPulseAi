import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import api from '../services/api';
import { ArrowRight, Eye, EyeOff, AlertCircle, Check } from 'lucide-react';

const TARGET_ROLES = [
  'Java Developer',
  'Python Developer',
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Data Analyst',
  'Data Scientist',
  'AI/ML Engineer',
  'Software Engineer'
];

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    user_type: 'student',
    name: '',
    email: '',
    password: '',
    college: '',
    degree: 'MCA / B.Tech CS',
    semester: 'Semester 2',
    graduation_year: 2026,
    company: '',
    current_role: '',
    experience_years: 2,
    industry: 'IT / Software',
    career_interest: 'Full Stack Developer'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [roles, setRoles] = useState(TARGET_ROLES);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const isPro = formData.user_type === 'working_professional';

  useEffect(() => {
    api.get('/career/roles')
      .then((res) => {
        const fetched = (res.data || []).map((r) => r.role_name).filter(Boolean);
        if (fetched.length > 0) {
          setRoles(fetched.sort());
          setFormData((prev) =>
            fetched.includes(prev.career_interest) ? prev : { ...prev, career_interest: fetched[0] }
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.name || !formData.email || !formData.password) {
      setError('Name, email, and password are required.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await register({
        ...formData,
        graduation_year: parseInt(formData.graduation_year, 10) || 2026,
        experience_years: isPro ? (parseFloat(formData.experience_years) || 0) : 0
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please check your information.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#1D2629] flex flex-col">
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
          <Link to="/login" className="font-mono text-[12px] text-[#5A656A] hover:text-[#1D2629]">
            Sign in →
          </Link>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl paper-card-offset overflow-hidden">
          <div className="px-6 py-4 bg-[#EAE7DF] border-b border-[#D8D5CC] flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="mono-label">REGISTER · PROFILE SETUP</span>
              <h1 className="font-display font-bold text-xl text-[#1D2629]">Create your account</h1>
            </div>
            <span className="font-mono text-[10px] text-[#5A656A]">
              Team Null Pointer · StudentPulse AI
            </span>
          </div>

          <div className="p-6 sm:p-8 bg-[#FCFBF8]">
            {/* Track Selector */}
            <div className="mb-6">
              <span className="mono-label block mb-2">01 · Select Track (Aap kya hain?)</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, user_type: 'student' }))}
                  className={`p-3.5 rounded-lg border text-left flex items-center justify-between ${
                    !isPro
                      ? 'bg-[#F5F4F0] border-[#C4663E] shadow-[inset_3px_0_0_0_#C4663E]'
                      : 'bg-[#FFFFFF] border-[#D8D5CC] hover:border-[#1D2629]/50'
                  }`}
                >
                  <div>
                    <span className="font-display font-bold text-sm text-[#1D2629] block">Student</span>
                    <span className="text-[12px] text-[#5A656A]">Academics, skill verification &amp; placement prep</span>
                  </div>
                  {!isPro && <Check className="w-4 h-4 text-[#C4663E]" />}
                </button>

                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, user_type: 'working_professional' }))}
                  className={`p-3.5 rounded-lg border text-left flex items-center justify-between ${
                    isPro
                      ? 'bg-[#F5F4F0] border-[#C4663E] shadow-[inset_3px_0_0_0_#C4663E]'
                      : 'bg-[#FFFFFF] border-[#D8D5CC] hover:border-[#1D2629]/50'
                  }`}
                >
                  <div>
                    <span className="font-display font-bold text-sm text-[#1D2629] block">Working Professional</span>
                    <span className="text-[12px] text-[#5A656A]">Upskilling, role switch &amp; growth tracking</span>
                  </div>
                  {isPro && <Check className="w-4 h-4 text-[#C4663E]" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-5 p-3 border border-[#C4663E]/50 bg-[#F4E5DC] text-[#8C4325] text-xs rounded-md flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block mono-label mb-1.5">Full Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your full name" required className="input-field" />
                </div>
                <div>
                  <label className="block mono-label mb-1.5">Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required className="input-field" />
                </div>
              </div>

              <div>
                <label className="block mono-label mb-1.5">Password (min 6 chars)</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create password"
                    required
                    className="input-field !pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A656A] hover:text-[#1D2629]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {!isPro ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E6E3DB]">
                  <div>
                    <label className="block mono-label mb-1.5">College / University</label>
                    <input type="text" name="college" value={formData.college} onChange={handleChange} placeholder="e.g. Graphic Era / DTU" className="input-field" />
                  </div>
                  <div>
                    <label className="block mono-label mb-1.5">Degree / Course</label>
                    <input type="text" name="degree" value={formData.degree} onChange={handleChange} className="input-field" />
                  </div>
                  <div>
                    <label className="block mono-label mb-1.5">Semester</label>
                    <select name="semester" value={formData.semester} onChange={handleChange} className="input-field">
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                        <option key={n} value={`Semester ${n}`}>Semester {n}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block mono-label mb-1.5">Graduation Year</label>
                    <input type="number" name="graduation_year" value={formData.graduation_year} onChange={handleChange} min={2024} max={2032} className="input-field tabular" />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E6E3DB]">
                  <div>
                    <label className="block mono-label mb-1.5">Current Company</label>
                    <input type="text" name="company" value={formData.company} onChange={handleChange} placeholder="e.g. TCS, Infosys, Startup" className="input-field" />
                  </div>
                  <div>
                    <label className="block mono-label mb-1.5">Current Role</label>
                    <input type="text" name="current_role" value={formData.current_role} onChange={handleChange} placeholder="e.g. Software Engineer" className="input-field" />
                  </div>
                  <div>
                    <label className="block mono-label mb-1.5">Years of Experience</label>
                    <input type="number" step="0.5" min={0} max={45} name="experience_years" value={formData.experience_years} onChange={handleChange} className="input-field tabular" />
                  </div>
                  <div>
                    <label className="block mono-label mb-1.5">Industry</label>
                    <select name="industry" value={formData.industry} onChange={handleChange} className="input-field">
                      <option value="IT / Software">IT / Software</option>
                      <option value="FinTech / Banking">FinTech / Banking</option>
                      <option value="E-Commerce / SaaS">E-Commerce / SaaS</option>
                      <option value="Data & Analytics">Data &amp; Analytics</option>
                      <option value="AI / Research">AI / Research</option>
                      <option value="Consulting">Consulting</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block mono-label mb-1.5">Target Career Role</label>
                <select name="career_interest" value={formData.career_interest} onChange={handleChange} className="input-field">
                  {roles.map(role => <option key={role} value={role}>{role}</option>)}
                </select>
              </div>

              <button type="submit" disabled={loading} className="btn-accent w-full !py-2.5 font-mono !text-xs mt-2">
                <span>{loading ? 'Initializing profile...' : `Create ${isPro ? 'Professional' : 'Student'} Account`}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
