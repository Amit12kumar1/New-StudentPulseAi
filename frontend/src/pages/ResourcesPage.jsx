import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  ExternalLink,
  Search,
  Video,
  FileCode,
  GraduationCap,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

const typeIcons = {
  Documentation: BookOpen,
  Tutorial: FileCode,
  Practice: GraduationCap,
  Video: Video,
  Course: GraduationCap
};

const ResourcesPage = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [forGapsOnly, setForGapsOnly] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchResources = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const params = new URLSearchParams();
      if (forGapsOnly) params.set('for_gaps', 'true');
      const query = params.toString() ? `?${params.toString()}` : '';
      const res = await api.get(`/resources${query}`);
      setResources(res.data || []);
    } catch (err) {
      setErrorMsg('Failed to load curated learning resources.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [forGapsOnly]);

  const types = ['All', ...Array.from(new Set(resources.map(r => r.resource_type)))];
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  const filtered = resources.filter(r => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.skill_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.skill_category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'All' || r.resource_type === selectedType;
    const matchesDiff = selectedDifficulty === 'All' || r.difficulty === selectedDifficulty;
    return matchesSearch && matchesType && matchesDiff;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-md p-6 bg-[#FCFBF8] border border-[#D8D5CC]  flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-[#F4E5DC] text-[#C4663E] border border-[#E4C2B0] text-xs font-semibold mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Curated Learning Directory</span>
          </div>
          <h2 className="text-xl font-bold text-[#1D2629]">Verified Learning Resources</h2>
          <p className="text-xs text-[#5A656A] max-w-2xl leading-relaxed">
            Official documentation, tutorials, and coding practice platforms matched directly to your target role skill gaps.
          </p>
        </div>

        <button
          onClick={() => setForGapsOnly(!forGapsOnly)}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center space-x-1.5 flex-shrink-0 ${
            forGapsOnly
              ? 'bg-teal-600/20 border-teal-500 text-[#2F6F5E]'
              : 'bg-[#F5F4F0] border-[#D8D5CC] text-[#5A656A] hover:border-[#1D2629]/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{forGapsOnly ? 'Showing My Gap Matches' : 'Filter by My Skill Gaps'}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-[#F4E5DC] border border-[#E4C2B0] text-[#8C4325] text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#5A656A]">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search by skill (e.g. Java, FastAPI, SQL, Docker)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#FCFBF8] border border-[#D8D5CC] text-xs text-[#1D2629] placeholder-slate-400 focus:outline-none focus:border-brand-500"
            />
          </div>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FCFBF8] border border-[#D8D5CC] text-xs text-[#1D2629] focus:outline-none focus:border-brand-500"
          >
            {difficulties.map((d) => (
              <option key={d} value={d}>{d === 'All' ? 'All Levels' : d}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1 lg:pb-0">
          {types.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedType === type
                  ? 'bg-[#1D2629] text-[#FCFBF8]'
                  : 'bg-[#FCFBF8] text-[#5A656A] hover:text-[#1D2629] border border-[#D8D5CC]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Resources Cards Grid */}
      {loading ? (
        <div className="py-20 text-center text-[#5A656A] text-xs">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          Loading curated resources...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#FCFBF8] border border-[#D8D5CC] text-xs text-[#5A656A]">
          No resources found matching your current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((res) => {
            const Icon = typeIcons[res.resource_type] || BookOpen;
            return (
              <div
                key={res.id}
                className="glass-card-hover p-5 rounded-2xl flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="p-1.5 rounded-lg bg-[#EAE7DF] text-[#C4663E]">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <span className="text-[10px] text-[#2F6F5E] font-mono font-semibold uppercase tracking-wider block">
                          {res.skill_name} • {res.resource_type}
                        </span>
                        <h4 className="text-sm font-bold text-[#1D2629] mt-0.5">{res.title}</h4>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#EAE7DF] text-[#5A656A] font-mono flex-shrink-0">
                      {res.difficulty}
                    </span>
                  </div>

                  <p className="text-xs text-[#5A656A] mt-2.5 leading-relaxed">
                    {res.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#D8D5CC] flex items-center justify-between">
                  <span className="text-[11px] text-[#5A656A] font-mono truncate max-w-[200px]">
                    {res.url.replace('https://', '')}
                  </span>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#EAE7DF] text-[#1D2629] border border-[#D8D5CC] text-xs font-semibold transition-colors"
                  >
                    <span>Visit Resource</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ResourcesPage;
