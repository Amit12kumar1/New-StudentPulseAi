import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Plus,
  Trash2,
  AlertCircle,
  Award,
  Search,
  X
} from 'lucide-react';
import api from '../services/api';

const SKILL_CATEGORIES = [
  'Programming',
  'Web Development',
  'Backend Development',
  'Database',
  'Computer Science',
  'AI / ML',
  'Data Science',
  'DevOps',
  'Tools',
  'Professional'
];

const SkillsPage = () => {
  const [skills, setSkills] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [newSkill, setNewSkill] = useState({
    skill_name: '',
    category: 'Programming',
    self_reported_level: 'Intermediate'
  });

  const notify = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const fetchSkills = async () => {
    try {
      const [myRes, catRes] = await Promise.all([
        api.get('/skills/my-skills'),
        api.get('/skills')
      ]);
      setSkills(myRes.data);
      setCatalog(catRes.data || []);
    } catch (err) {
      console.error("Failed to fetch skills:", err);
      notify('error', 'Failed to load skills.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.skill_name.trim()) return;
    try {
      await api.post('/skills/my-skills', newSkill);
      setShowAddModal(false);
      setNewSkill({ skill_name: '', category: 'Programming', self_reported_level: 'Intermediate' });
      fetchSkills();
      notify('success', 'Skill saved to your competency profile!');
    } catch (err) {
      notify('error', err.response?.data?.detail || 'Error adding skill.');
    }
  };

  const handleUpdateLevel = async (id, level) => {
    try {
      await api.put(`/skills/my-skills/${id}`, { self_reported_level: level });
      fetchSkills();
      notify('success', `Skill proficiency updated to ${level}.`);
    } catch (err) {
      notify('error', 'Failed to update skill level.');
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await api.delete(`/skills/my-skills/${id}`);
      fetchSkills();
      notify('success', 'Skill removed.');
    } catch (err) {
      notify('error', 'Failed to remove skill.');
    }
  };

  const categories = ['All', ...Array.from(new Set(skills.map(s => s.category)))];
  const filteredSkills = skills.filter(s => {
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch = !searchTerm.trim() ||
      s.skill_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (loading) {
    return (
      <div className="py-20 text-center text-[#5A656A] text-xs">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        Loading verified competencies...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Evidence Banner */}
      <div className="rounded-md p-6 bg-[#FCFBF8] border border-[#D8D5CC]  flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB] text-xs font-semibold mb-1">
            <Award className="w-3.5 h-3.5" />
            <span>Dual Indicator Standard</span>
          </div>
          <h2 className="text-xl font-bold text-[#1D2629]">Skills & Competency Verification</h2>
          <p className="text-xs text-[#5A656A] max-w-2xl leading-relaxed">
            StudentPulse AI strictly separates <strong>self-reported proficiency</strong> from <strong>verified assessment performance</strong>. To turn self-reported skills into certified badges, complete the corresponding technical assessments.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-lg bg-[#1D2629] text-[#FCFBF8] hover:bg-[#C4663E] text-[#FCFBF8] font-semibold text-xs transition-colors flex items-center space-x-1.5 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {message.text && (
        <div className={`p-3 rounded-lg text-xs flex items-center space-x-2 ${
          message.type === 'success'
            ? 'bg-[#E2EFEA] border border-[#B7D5CB] text-[#2F6F5E]'
            : 'bg-[#F4E5DC] border border-[#E4C2B0] text-[#8C4325]'
        }`}>
          {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Search & Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#5A656A]">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search your skills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#FCFBF8] border border-[#D8D5CC] text-xs text-[#1D2629] placeholder-slate-400 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#1D2629] text-[#FCFBF8] shadow-sm'
                  : 'bg-[#FCFBF8] text-[#5A656A] hover:text-[#1D2629] border border-[#D8D5CC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Skills Grid */}
      {filteredSkills.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#FCFBF8] border border-dashed border-[#D8D5CC] space-y-3">
          <AlertCircle className="w-8 h-8 text-[#5A656A] mx-auto" />
          <h3 className="text-sm font-bold text-[#1D2629]">No skills recorded matching this filter</h3>
          <p className="text-xs text-[#5A656A] max-w-sm mx-auto">
            Log your languages and frameworks, or take a skill assessment to automatically record verified proficiencies.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-lg bg-[#EAE7DF] hover:bg-[#E2DFD6] text-[#1D2629] text-xs font-medium inline-flex items-center space-x-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Skill</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSkills.map((s) => (
            <div key={s.id} className="glass-card-hover p-5 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] text-[#5A656A] uppercase tracking-wider font-mono">{s.category}</span>
                    <h4 className="text-base font-bold text-[#1D2629] mt-0.5">{s.skill_name}</h4>
                  </div>
                  <button
                    onClick={() => handleDeleteSkill(s.id)}
                    className="text-[#5A656A] hover:text-[#C4663E] p-1"
                    title="Remove skill"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <span className="text-[10px] font-semibold text-[#5A656A] block mb-1">Self-Reported Level</span>
                    <select
                      value={s.self_reported_level}
                      onChange={(e) => handleUpdateLevel(s.id, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                    >
                      <option value="Beginner">Beginner (Concept Only)</option>
                      <option value="Intermediate">Intermediate (Project Use)</option>
                      <option value="Advanced">Advanced (Production Scale)</option>
                    </select>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                    <span className="text-[10px] font-semibold text-[#5A656A] block mb-0.5">Verification Status</span>
                    {s.assessment_score !== null ? (
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold flex items-center space-x-1 ${
                          s.assessment_score >= 70 ? 'text-[#2F6F5E]' : 'text-[#9A6324]'
                        }`}>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Verified ({s.assessment_score}%)</span>
                        </span>
                        <Link to="/assessments" className="text-[10px] text-[#C4663E] hover:underline font-semibold">
                          Retake
                        </Link>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#5A656A]">Unverified</span>
                        <Link
                          to="/assessments"
                          className="px-2 py-0.5 rounded bg-[#F5F4F0] hover:bg-[#EAE7DF] text-[#1D2629] border border-[#D8D5CC] text-[10px] font-semibold transition-colors"
                        >
                          Take Test
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#D8D5CC] text-[11px] text-[#5A656A] font-mono">
                Updated: {new Date(s.updated_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Skill Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2629]/45 p-4">
          <div className="bg-[#FCFBF8] border border-[#D8D5CC] rounded-2xl p-6 max-w-md w-full ">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#1D2629]">Add Technical or Professional Skill</h3>
              <button onClick={() => setShowAddModal(false)} className="text-[#5A656A] hover:text-[#1D2629]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAddSkill} className="space-y-3">
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Skill Name (pick from catalog or type custom)</label>
                <input
                  type="text"
                  list="skills-master-list"
                  placeholder="e.g. Core Java, Python, React.js, Docker"
                  value={newSkill.skill_name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const found = catalog.find(sk => sk.name.toLowerCase() === name.toLowerCase());
                    setNewSkill({
                      ...newSkill,
                      skill_name: name,
                      category: found ? found.category : newSkill.category
                    });
                  }}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
                <datalist id="skills-master-list">
                  {catalog.map((sk) => (
                    <option key={sk.id} value={sk.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Category</label>
                <select
                  value={newSkill.category}
                  onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                >
                  {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Self-Reported Level</label>
                <select
                  value={newSkill.self_reported_level}
                  onChange={(e) => setNewSkill({ ...newSkill, self_reported_level: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#EAE7DF] text-xs text-[#5A656A] hover:bg-[#E2DFD6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#1D2629] text-[#FCFBF8] hover:bg-[#C4663E] text-[#FCFBF8] font-semibold text-xs"
                >
                  Save Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillsPage;
