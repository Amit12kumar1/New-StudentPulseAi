import React, { useState, useEffect } from 'react';
import {
  User,
  Award,
  Plus,
  Trash2,
  ExternalLink,
  Edit2,
  Save,
  CheckCircle2,
  AlertCircle,
  FolderGit2,
  Sparkles,
  X
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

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

const ProfilePage = () => {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [skillCatalog, setSkillCatalog] = useState([]);
  const [projects, setProjects] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });

  // Skill Modal
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [newSkill, setNewSkill] = useState({
    skill_name: '',
    category: 'Programming',
    self_reported_level: 'Intermediate'
  });

  // Project Modal (create & edit)
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    technologies: '',
    github_url: '',
    live_url: '',
    status: 'Completed'
  });

  // Certification Modal (create & edit)
  const [showCertModal, setShowCertModal] = useState(false);
  const [editingCertId, setEditingCertId] = useState(null);
  const [certForm, setCertForm] = useState({
    title: '',
    issuing_organization: '',
    completion_date: '',
    credential_url: ''
  });

  const notify = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3500);
  };

  const fetchData = async () => {
    try {
      const [profRes, skillRes, catalogRes, projRes, certRes, roleRes] = await Promise.all([
        api.get('/profile'),
        api.get('/skills/my-skills'),
        api.get('/skills'),
        api.get('/projects'),
        api.get('/certifications'),
        api.get('/career/roles')
      ]);
      setProfile(profRes.data);
      setEditForm(profRes.data);
      setSkills(skillRes.data);
      setSkillCatalog(catalogRes.data || []);
      setProjects(projRes.data);
      setCertifications(certRes.data);
      setRoles((roleRes.data || []).map((r) => r.role_name).sort());
    } catch (err) {
      console.error("Failed to load profile:", err);
      notify('error', 'Error loading student profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...editForm,
        graduation_year: parseInt(editForm.graduation_year, 10) || 2026
      };
      const res = await api.put('/profile', payload);
      setProfile(res.data);
      setEditForm(res.data);
      setIsEditingProfile(false);
      await refreshUser();
      notify('success', 'Student profile updated & target role synced!');
    } catch (err) {
      notify('error', err.response?.data?.detail || 'Failed to update profile.');
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.skill_name.trim()) return;
    try {
      await api.post('/skills/my-skills', newSkill);
      setShowSkillModal(false);
      setNewSkill({ skill_name: '', category: 'Programming', self_reported_level: 'Intermediate' });
      fetchData();
      notify('success', 'Skill saved to profile!');
    } catch (err) {
      notify('error', err.response?.data?.detail || 'Failed to add skill.');
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await api.delete(`/skills/my-skills/${id}`);
      fetchData();
      notify('success', 'Skill removed.');
    } catch (err) {
      notify('error', 'Failed to delete skill.');
    }
  };

  const openCreateProject = () => {
    setEditingProjectId(null);
    setProjectForm({
      title: '',
      description: '',
      technologies: '',
      github_url: '',
      live_url: '',
      status: 'Completed'
    });
    setShowProjectModal(true);
  };

  const openEditProject = (proj) => {
    setEditingProjectId(proj.id);
    setProjectForm({
      title: proj.title || '',
      description: proj.description || '',
      technologies: proj.technologies || '',
      github_url: proj.github_url || '',
      live_url: proj.live_url || '',
      status: proj.status || 'Completed'
    });
    setShowProjectModal(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!projectForm.title.trim() || !projectForm.description.trim()) return;
    try {
      if (editingProjectId) {
        await api.put(`/projects/${editingProjectId}`, projectForm);
        notify('success', 'Project updated successfully!');
      } else {
        await api.post('/projects', projectForm);
        notify('success', 'Project added to student profile!');
      }
      setShowProjectModal(false);
      setEditingProjectId(null);
      fetchData();
    } catch (err) {
      notify('error', err.response?.data?.detail || 'Failed to save project.');
    }
  };

  const handleProjectStatusChange = async (id, status) => {
    try {
      await api.put(`/projects/${id}`, { status });
      fetchData();
      notify('success', `Project status set to ${status}.`);
    } catch (err) {
      notify('error', 'Failed to update project status.');
    }
  };

  const handleDeleteProject = async (id) => {
    try {
      await api.delete(`/projects/${id}`);
      fetchData();
      notify('success', 'Project deleted.');
    } catch (err) {
      notify('error', 'Failed to delete project.');
    }
  };

  const openCreateCert = () => {
    setEditingCertId(null);
    setCertForm({ title: '', issuing_organization: '', completion_date: '', credential_url: '' });
    setShowCertModal(true);
  };

  const openEditCert = (cert) => {
    setEditingCertId(cert.id);
    setCertForm({
      title: cert.title || '',
      issuing_organization: cert.issuing_organization || '',
      completion_date: cert.completion_date || '',
      credential_url: cert.credential_url || ''
    });
    setShowCertModal(true);
  };

  const handleSaveCert = async (e) => {
    e.preventDefault();
    if (!certForm.title.trim() || !certForm.issuing_organization.trim()) return;
    try {
      if (editingCertId) {
        await api.put(`/certifications/${editingCertId}`, certForm);
        notify('success', 'Certification updated!');
      } else {
        await api.post('/certifications', certForm);
        notify('success', 'Certification added to profile!');
      }
      setShowCertModal(false);
      setEditingCertId(null);
      fetchData();
    } catch (err) {
      notify('error', err.response?.data?.detail || 'Failed to save certification.');
    }
  };

  const handleDeleteCert = async (id) => {
    try {
      await api.delete(`/certifications/${id}`);
      fetchData();
      notify('success', 'Certification removed.');
    } catch (err) {
      notify('error', 'Failed to delete certification.');
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-[#5A656A] text-xs">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        Loading unified capability profile...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {message.text && (
        <div
          className={`p-3.5 rounded-lg text-xs flex items-center space-x-2 ${
            message.type === 'success'
              ? 'bg-[#E2EFEA] border border-[#B7D5CB] text-[#2F6F5E]'
              : 'bg-[#F4E5DC] border border-[#E4C2B0] text-[#8C4325]'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Basic Academic Info Card */}
      <div className="glass-card p-6 rounded-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#F4E5DC] text-[#C4663E] border border-[#E4C2B0] flex items-center justify-center border border-brand-500/20">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#1D2629]">
                  {profile?.user_type === 'working_professional' ? 'Professional Profile & Experience' : 'Basic Information & Academics'}
                </h2>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  profile?.user_type === 'working_professional'
                    ? 'bg-[#F5F4F0] text-[#1D2629] border border-[#D8D5CC] border-violet-500/30'
                    : 'bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB] border-teal-500/30'
                }`}>
                  {profile?.user_type === 'working_professional' ? 'Working Professional' : 'Student'}
                </span>
              </div>
              <p className="text-xs text-[#5A656A]">
                {profile?.user_type === 'working_professional'
                  ? 'Current organization, role, experience & transition goal'
                  : 'Verified identity and university background'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (!isEditingProfile) setEditForm(profile);
              setIsEditingProfile(!isEditingProfile);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#EAE7DF] hover:bg-[#E2DFD6] text-[#1D2629] text-xs font-semibold border border-[#D8D5CC] flex items-center space-x-1.5 transition-colors"
          >
            {isEditingProfile ? <span>Cancel</span> : <><Edit2 className="w-3.5 h-3.5" /><span>Edit Profile</span></>}
          </button>
        </div>

        {isEditingProfile ? (
          <form onSubmit={handleUpdateProfile} className="space-y-4 mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5A656A] mb-1">Account Type</label>
                <select
                  value={editForm.user_type || 'student'}
                  onChange={(e) => setEditForm({ ...editForm, user_type: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                >
                  <option value="student">Student</option>
                  <option value="working_professional">Working Professional</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5A656A] mb-1">Full Name</label>
                <input
                  type="text"
                  value={editForm.name || ''}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5A656A] mb-1">Target Career Role</label>
                <select
                  value={editForm.career_interest || ''}
                  onChange={(e) => setEditForm({ ...editForm, career_interest: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5A656A] mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={editForm.phone || ''}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  placeholder="+91 98765-43210"
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>

              {editForm.user_type === 'working_professional' ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#5A656A] mb-1">Current Company</label>
                    <input
                      type="text"
                      value={editForm.company || ''}
                      onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5A656A] mb-1">Current Job Title</label>
                    <input
                      type="text"
                      value={editForm.current_role || ''}
                      onChange={(e) => setEditForm({ ...editForm, current_role: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5A656A] mb-1">Years of Experience</label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={45}
                      value={editForm.experience_years ?? 0}
                      onChange={(e) => setEditForm({ ...editForm, experience_years: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5A656A] mb-1">Industry / Domain</label>
                    <input
                      type="text"
                      value={editForm.industry || ''}
                      onChange={(e) => setEditForm({ ...editForm, industry: e.target.value })}
                      placeholder="e.g. IT / Software, FinTech"
                      className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#5A656A] mb-1">College / University</label>
                    <input
                      type="text"
                      value={editForm.college || ''}
                      onChange={(e) => setEditForm({ ...editForm, college: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5A656A] mb-1">Degree / Course</label>
                    <input
                      type="text"
                      value={editForm.degree || ''}
                      onChange={(e) => setEditForm({ ...editForm, degree: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5A656A] mb-1">Current Semester</label>
                    <input
                      type="text"
                      value={editForm.semester || ''}
                      onChange={(e) => setEditForm({ ...editForm, semester: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5A656A] mb-1">Graduation Year</label>
                    <input
                      type="number"
                      min={2020}
                      max={2035}
                      value={editForm.graduation_year || 2026}
                      onChange={(e) => setEditForm({ ...editForm, graduation_year: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5A656A] mb-1">Professional Bio / Summary</label>
              <textarea
                rows={3}
                value={editForm.bio || ''}
                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                placeholder="Share your technical interests, experience highlights, and career goals..."
                className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
              />
            </div>
            <button
              type="submit"
              className="btn-primary !py-2 !px-4 !text-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Profile Updates</span>
            </button>
          </form>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider block">Full Name</span>
                <p className="text-xs font-bold text-[#1D2629] mt-0.5">{profile?.name || 'Not provided'}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider block">Email</span>
                <p className="text-xs font-medium text-[#5A656A] mt-0.5">{profile?.email}</p>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider block">Phone</span>
                <p className="text-xs font-medium text-[#5A656A] mt-0.5">{profile?.phone || 'Not provided'}</p>
              </div>
              {profile?.user_type === 'working_professional' ? (
                <>
                  <div className="p-3 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                    <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider block">Current Company</span>
                    <p className="text-xs font-bold text-[#1D2629] mt-0.5">{profile?.company || 'Not specified'}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                    <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider block">Role & Experience</span>
                    <p className="text-xs font-medium text-[#5A656A] mt-0.5">
                      {profile?.current_role || '—'} • {profile?.experience_years ?? 0} yrs ({profile?.industry || 'Tech'})
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                    <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider block">College</span>
                    <p className="text-xs font-bold text-[#1D2629] mt-0.5">{profile?.college || 'Not specified'}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                    <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider block">Degree & Semester</span>
                    <p className="text-xs font-medium text-[#5A656A] mt-0.5">
                      {profile?.degree || 'Engineering'} • {profile?.semester || '—'} (Class of {profile?.graduation_year})
                    </p>
                  </div>
                </>
              )}
              <div className="p-3 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider block">Target Career Role</span>
                <p className="text-xs font-bold text-[#C4663E] mt-0.5">{profile?.career_interest}</p>
              </div>
            </div>
            {profile?.bio && (
              <div className="p-3.5 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC]">
                <span className="text-[10px] text-[#5A656A] font-semibold uppercase tracking-wider block mb-1">Bio / Summary</span>
                <p className="text-xs text-[#5A656A] leading-relaxed">{profile.bio}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Skills Section */}
      <div className="glass-card p-6 rounded-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB] flex items-center justify-center border border-teal-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1D2629]">Skills & Competency Evidence</h2>
              <p className="text-xs text-[#5A656A]">Self-reported claims vs. verified assessment performance</p>
            </div>
          </div>
          <button
            onClick={() => setShowSkillModal(true)}
            className="px-3 py-1.5 rounded-lg bg-[#1D2629] hover:bg-[#C4663E] text-[#FCFBF8] text-xs font-semibold flex items-center space-x-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Skill</span>
          </button>
        </div>

        {skills.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#5A656A] border border-dashed border-[#D8D5CC] rounded-xl">
            No technical skills logged yet. Add your programming languages and frameworks.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {skills.map((s) => (
              <div key={s.id} className="p-3.5 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-[#1D2629]">{s.skill_name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EAE7DF] text-[#5A656A]">
                      {s.self_reported_level}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center space-x-2">
                    {s.assessment_score !== null ? (
                      <span className="text-[10px] font-semibold text-[#2F6F5E] flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verified: {s.assessment_score}%</span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#5A656A]">Self-Reported Only</span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteSkill(s.id)}
                  className="text-[#5A656A] hover:text-[#C4663E] p-1"
                  title="Remove skill"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Projects Section */}
      <div className="glass-card p-6 rounded-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5F4F0] text-[#1D2629] border border-[#D8D5CC] flex items-center justify-center border border-violet-500/20">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1D2629]">Project Experience</h2>
              <p className="text-xs text-[#5A656A]">Portfolio work demonstrating applied technical capabilities</p>
            </div>
          </div>
          <button
            onClick={openCreateProject}
            className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-[#C4663E] text-[#1D2629] text-xs font-semibold flex items-center space-x-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Project</span>
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#5A656A] border border-dashed border-[#D8D5CC] rounded-xl">
            No projects added yet. Showcase your technical projects or adopt one from Project Recommendations.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((p) => (
              <div key={p.id} className="p-4 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm text-[#1D2629]">{p.title}</h4>
                      <select
                        value={p.status}
                        onChange={(e) => handleProjectStatusChange(p.id, e.target.value)}
                        className="mt-1 text-[10px] font-mono px-2 py-0.5 rounded bg-[#F4E5DC] text-[#C4663E] border border-[#E4C2B0] focus:outline-none cursor-pointer"
                      >
                        <option value="Planned" className="bg-[#FCFBF8] text-[#1D2629]">Planned</option>
                        <option value="In Progress" className="bg-[#FCFBF8] text-[#1D2629]">In Progress</option>
                        <option value="Completed" className="bg-[#FCFBF8] text-[#1D2629]">Completed</option>
                      </select>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => openEditProject(p)}
                        className="text-[#5A656A] hover:text-[#C4663E] p-1"
                        title="Edit project"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteProject(p.id)}
                        className="text-[#5A656A] hover:text-[#C4663E] p-1"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#5A656A] mt-2 leading-relaxed">{p.description}</p>
                  <p className="text-[11px] text-[#2F6F5E] font-mono mt-2">
                    Stack: {p.technologies}
                  </p>
                </div>

                {(p.github_url || p.live_url) && (
                  <div className="flex items-center space-x-3 pt-3 mt-3 border-t border-[#D8D5CC] text-xs">
                    {p.github_url && (
                      <a href={p.github_url} target="_blank" rel="noreferrer" className="text-[#5A656A] hover:text-[#1D2629] flex items-center space-x-1 font-medium">
                        <span>GitHub</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {p.live_url && (
                      <a href={p.live_url} target="_blank" rel="noreferrer" className="text-[#C4663E] hover:underline flex items-center space-x-1 font-medium">
                        <span>Live Demo</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Certifications Section */}
      <div className="glass-card p-6 rounded-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#F5ECDF] text-[#9A6324] border border-[#E0CEB3] flex items-center justify-center border border-amber-500/20">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1D2629]">Certifications & Credentials</h2>
              <p className="text-xs text-[#5A656A]">Verified courses, badges, and industry certifications</p>
            </div>
          </div>
          <button
            onClick={openCreateCert}
            className="px-3 py-1.5 rounded-lg bg-[#1D2629] hover:bg-[#C4663E] text-[#FCFBF8] text-xs font-semibold flex items-center space-x-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Certification</span>
          </button>
        </div>

        {certifications.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#5A656A] border border-dashed border-[#D8D5CC] rounded-xl">
            No certifications added yet. Record your AWS, Coursera, NPTEL, or Oracle credentials.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certifications.map((c) => (
              <div key={c.id} className="p-4 rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] flex flex-col justify-between">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm text-[#1D2629]">{c.title}</h4>
                    <p className="text-xs text-[#9A6324] font-medium mt-0.5">{c.issuing_organization}</p>
                    {c.completion_date && (
                      <p className="text-[11px] text-[#5A656A] font-mono mt-1">Completed: {c.completion_date}</p>
                    )}
                  </div>
                  <div className="flex items-center space-x-1">
                    <button onClick={() => openEditCert(c)} className="text-[#5A656A] hover:text-[#C4663E] p-1" title="Edit">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDeleteCert(c.id)} className="text-[#5A656A] hover:text-[#C4663E] p-1" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {c.credential_url && (
                  <a
                    href={c.credential_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 pt-2 border-t border-[#D8D5CC] text-xs text-[#C4663E] hover:underline flex items-center space-x-1"
                  >
                    <span>Verify Credential</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Skill Modal */}
      {showSkillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2629]/45 p-4">
          <div className="bg-[#FCFBF8] border border-[#D8D5CC] rounded-2xl p-6 max-w-md w-full ">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#1D2629]">Add Skill to Profile</h3>
              <button onClick={() => setShowSkillModal(false)} className="text-[#5A656A] hover:text-[#1D2629]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAddSkill} className="space-y-3">
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Skill Name</label>
                <input
                  type="text"
                  list="skill-catalog-options"
                  placeholder="e.g. Core Java, Python, React.js, SQL"
                  value={newSkill.skill_name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const match = skillCatalog.find((sk) => sk.name.toLowerCase() === name.toLowerCase());
                    setNewSkill({
                      ...newSkill,
                      skill_name: name,
                      category: match ? match.category : newSkill.category
                    });
                  }}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
                <datalist id="skill-catalog-options">
                  {skillCatalog.map((sk) => (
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
                <label className="block text-xs text-[#5A656A] mb-1">Self-Reported Proficiency</label>
                <select
                  value={newSkill.self_reported_level}
                  onChange={(e) => setNewSkill({ ...newSkill, self_reported_level: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                >
                  <option value="Beginner">Beginner (Foundational)</option>
                  <option value="Intermediate">Intermediate (Project Application)</option>
                  <option value="Advanced">Advanced (Production & Edge Cases)</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setShowSkillModal(false)} className="px-3 py-1.5 rounded-lg bg-[#EAE7DF] text-xs text-[#5A656A] hover:bg-[#E2DFD6]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#1D2629] hover:bg-[#C4663E] text-[#FCFBF8] font-semibold text-xs">
                  Save Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2629]/45 p-4">
          <div className="bg-[#FCFBF8] border border-[#D8D5CC] rounded-2xl p-6 max-w-lg w-full ">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#1D2629]">{editingProjectId ? 'Edit Project' : 'Add Student Project'}</h3>
              <button onClick={() => setShowProjectModal(false)} className="text-[#5A656A] hover:text-[#1D2629]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveProject} className="space-y-3">
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Project Title</label>
                <input
                  type="text"
                  placeholder="e.g. Distributed Task Scheduler"
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Description & Problem Solved</label>
                <textarea
                  rows={2}
                  placeholder="Explain the architectural problem your project addresses..."
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#5A656A] mb-1">Technologies Used</label>
                  <input
                    type="text"
                    placeholder="e.g. Java, Spring Boot, PostgreSQL"
                    value={projectForm.technologies}
                    onChange={(e) => setProjectForm({ ...projectForm, technologies: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5A656A] mb-1">Status</label>
                  <select
                    value={projectForm.status}
                    onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#5A656A] mb-1">GitHub URL</label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={projectForm.github_url}
                    onChange={(e) => setProjectForm({ ...projectForm, github_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5A656A] mb-1">Live Demo URL</label>
                  <input
                    type="url"
                    placeholder="https://demo.example.com"
                    value={projectForm.live_url}
                    onChange={(e) => setProjectForm({ ...projectForm, live_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setShowProjectModal(false)} className="px-3 py-1.5 rounded-lg bg-[#EAE7DF] text-xs text-[#5A656A] hover:bg-[#E2DFD6]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-[#C4663E] text-[#1D2629] font-semibold text-xs">
                  {editingProjectId ? 'Update Project' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Certification Modal */}
      {showCertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D2629]/45 p-4">
          <div className="bg-[#FCFBF8] border border-[#D8D5CC] rounded-2xl p-6 max-w-md w-full ">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#1D2629]">{editingCertId ? 'Edit Certification' : 'Add Certification'}</h3>
              <button onClick={() => setShowCertModal(false)} className="text-[#5A656A] hover:text-[#1D2629]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveCert} className="space-y-3">
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Certification Title</label>
                <input
                  type="text"
                  placeholder="e.g. AWS Certified Cloud Practitioner"
                  value={certForm.title}
                  onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Issuing Organization</label>
                <input
                  type="text"
                  placeholder="e.g. Amazon Web Services, Coursera, Oracle"
                  value={certForm.issuing_organization}
                  onChange={(e) => setCertForm({ ...certForm, issuing_organization: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Completion Date</label>
                <input
                  type="month"
                  value={certForm.completion_date}
                  onChange={(e) => setCertForm({ ...certForm, completion_date: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A656A] mb-1">Credential URL</label>
                <input
                  type="url"
                  placeholder="https://www.credly.com/..."
                  value={certForm.credential_url}
                  onChange={(e) => setCertForm({ ...certForm, credential_url: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F5F4F0] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-3">
                <button type="button" onClick={() => setShowCertModal(false)} className="px-3 py-1.5 rounded-lg bg-[#EAE7DF] text-xs text-[#5A656A] hover:bg-[#E2DFD6]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#1D2629] hover:bg-[#C4663E] text-[#FCFBF8] font-semibold text-xs">
                  {editingCertId ? 'Update' : 'Save Certification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
