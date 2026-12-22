import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Award,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import api from '../services/api';

const AssessmentsPage = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pastResults, setPastResults] = useState([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchPastResults = async () => {
    try {
      const res = await api.get('/assessments/results');
      setPastResults(res.data || []);
    } catch (err) {
      console.error("Failed to load past assessment results:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        const res = await api.get('/assessments/categories');
        const cats = res.data || [];
        setCategories(cats);
        if (cats.length > 0) {
          setSelectedCategory(cats[0]);
        }
      } catch (err) {
        setErrorMsg('Failed to load assessment categories.');
      }
      fetchPastResults();
    };
    init();
  }, []);

  const fetchQuestions = async (cat) => {
    if (!cat) return;
    setLoading(true);
    setErrorMsg('');
    setResult(null);
    setAnswers({});
    setCurrentQuestionIndex(0);
    try {
      const res = await api.get(`/assessments/questions?category=${encodeURIComponent(cat)}`);
      setQuestions(res.data || []);
    } catch (err) {
      console.error("Failed to fetch questions:", err);
      setErrorMsg('Failed to load questions for this category.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCategory) {
      fetchQuestions(selectedCategory);
    }
  }, [selectedCategory]);

  const handleSelectOption = (questionId, option) => {
    setErrorMsg('');
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length === 0) {
      setErrorMsg("Please answer at least one question before submitting.");
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        category: selectedCategory,
        answers: Object.entries(answers).map(([qId, ans]) => ({
          question_id: parseInt(qId, 10),
          selected_answer: ans
        }))
      };
      const res = await api.post('/assessments/submit', payload);
      setResult(res.data);
      fetchPastResults();
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || 'Assessment submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentQ = questions[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-md p-6 bg-[#FCFBF8] border border-[#D8D5CC]  flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded bg-[#F5F4F0] text-[#1D2629] border border-[#D8D5CC] text-xs font-semibold mb-1">
            <Award className="w-3.5 h-3.5" />
            <span>Verified Knowledge Engine</span>
          </div>
          <h2 className="text-xl font-bold text-[#1D2629]">Technical Skill Assessments</h2>
          <p className="text-xs text-[#5A656A] max-w-2xl leading-relaxed">
            Test your competencies through verified MCQs. Scores earned here directly update your capability profile and are distinguished from self-reported claims.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-[#F4E5DC] border border-[#E4C2B0] text-[#8C4325] text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Dynamic Category Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === cat
                ? 'bg-[#1D2629] text-[#FCFBF8]'
                : 'bg-[#FCFBF8] text-[#5A656A] hover:text-[#1D2629] border border-[#D8D5CC]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Assessment Container */}
      {result ? (
        <div className="glass-card p-6 sm:p-8 rounded-md space-y-6 animate-fadeIn">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-[#E2EFEA] text-[#2F6F5E] border border-[#B7D5CB] flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#5A656A] block">
              Assessment Completed: {result.category}
            </span>
            <h3 className="text-3xl font-extrabold text-[#1D2629]">
              Score: {result.score} / {result.total_questions} ({result.percentage}%)
            </h3>
            <p className="text-xs text-[#5A656A] max-w-md mx-auto">
              Your verified skill indicators have been updated in real time.
            </p>
          </div>

          {/* Skill Tag Breakdown */}
          {result.breakdown?.skill_breakdown && (
            <div className="max-w-lg mx-auto bg-[#F5F4F0] p-4 rounded-xl border border-[#D8D5CC] space-y-2.5">
              <span className="text-[11px] font-bold text-[#5A656A] uppercase tracking-wider block">
                Skill-wise Verified Breakdown
              </span>
              {Object.entries(result.breakdown.skill_breakdown).map(([skill, data]) => (
                <div key={skill} className="flex items-center justify-between text-xs">
                  <span className="text-[#1D2629] font-medium">{skill}</span>
                  <span className={`font-semibold ${data.percentage >= 70 ? 'text-[#2F6F5E]' : 'text-[#9A6324]'}`}>
                    {data.correct}/{data.total} ({data.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Detailed Question-by-Question Review */}
          {result.review && result.review.length > 0 && (
            <div className="space-y-3 text-left">
              <h4 className="text-xs font-bold text-[#5A656A] uppercase tracking-wider">Detailed Answer Review</h4>
              {result.review.map((item, idx) => (
                <div
                  key={item.question_id || idx}
                  className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                    item.is_correct
                      ? 'bg-[#E2EFEA] border-[#B7D5CB]'
                      : 'bg-[#F4E5DC] border-[#E4C2B0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-[#1D2629]">Q{idx + 1}. {item.question_text}</p>
                    {item.is_correct ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2F6F5E] flex-shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-[#C4663E] flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-[#5A656A]">
                    Your Answer: <span className={item.is_correct ? 'text-[#2F6F5E] font-semibold' : 'text-[#C4663E] font-semibold'}>{item.selected_answer}</span>
                  </p>
                  {!item.is_correct && (
                    <p className="text-[#5A656A]">
                      Correct Answer: <span className="text-[#2F6F5E] font-semibold">{item.correct_answer}</span>
                    </p>
                  )}
                  {item.explanation && (
                    <p className="text-[#5A656A] text-[11px] pt-1 border-t border-[#D8D5CC]">
                      <strong>Explanation:</strong> {item.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => fetchQuestions(selectedCategory)}
              className="px-4 py-2 rounded-lg bg-[#EAE7DF] hover:bg-[#E2DFD6] text-[#1D2629] text-xs font-semibold transition-colors flex items-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Assessment</span>
            </button>
            <Link
              to="/analysis"
              className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-[#C4663E] text-[#1D2629] text-xs font-semibold transition-colors flex items-center space-x-1.5"
            >
              <span>Run Skill Gap Analysis</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/dashboard"
              className="px-4 py-2 rounded-lg bg-[#1D2629] text-[#FCFBF8] hover:bg-[#C4663E] text-[#FCFBF8] text-xs font-semibold transition-colors flex items-center space-x-1.5"
            >
              <span>View Dashboard Updates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : loading ? (
        <div className="py-20 text-center text-[#5A656A] text-xs">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          Loading questions for {selectedCategory}...
        </div>
      ) : questions.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#FCFBF8] border border-[#D8D5CC] text-xs text-[#5A656A]">
          No questions currently available for this category.
        </div>
      ) : (
        <div className="glass-card p-6 sm:p-7 rounded-md space-y-6">
          {/* Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-[#D8D5CC] pb-4">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-[#1D2629]">
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#EAE7DF] text-[#5A656A] font-mono text-[10px]">
                {currentQ.difficulty}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#F5F4F0] text-[#1D2629] border border-[#D8D5CC] text-[10px]">
                {currentQ.skill_tag}
              </span>
            </div>
            <span className="text-[#5A656A] font-mono">
              Answered: {answeredCount}/{questions.length}
            </span>
          </div>

          {/* Question Step Dots */}
          <div className="flex items-center space-x-1.5">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestionIndex(idx)}
                className={`h-2 flex-1 rounded-full transition-all ${
                  idx === currentQuestionIndex
                    ? 'bg-[#C4663E]'
                    : answers[q.id]
                    ? 'bg-emerald-500/70'
                    : 'bg-[#EAE7DF]'
                }`}
                title={`Question ${idx + 1}`}
              />
            ))}
          </div>

          <div className="py-2">
            <p className="text-base sm:text-lg font-semibold text-[#1D2629] leading-relaxed">
              {currentQ.question_text}
            </p>
          </div>

          <div className="space-y-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = answers[currentQ.id] === opt;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(currentQ.id, opt)}
                  className={`w-full p-4 rounded-xl text-left text-xs font-medium transition-all flex items-center justify-between border ${
                    isSelected
                      ? 'bg-[#F4E5DC] border-[#C4663E] text-[#1D2629]'
                      : 'bg-[#F5F4F0] border-[#D8D5CC] text-[#5A656A] hover:border-[#D8D5CC] hover:bg-[#F5F4F0]'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                      isSelected ? 'bg-[#1D2629] text-[#FCFBF8]' : 'bg-[#EAE7DF] text-[#5A656A]'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {isSelected && <CheckCircle2 className="w-4 h-4 text-[#1D2629] flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#D8D5CC]">
            <button
              onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
              disabled={currentQuestionIndex === 0}
              className="px-4 py-2 rounded-lg bg-[#EAE7DF] hover:bg-[#E2DFD6] text-[#5A656A] text-xs font-semibold disabled:opacity-40"
            >
              Previous
            </button>

            <div className="flex space-x-2">
              {currentQuestionIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
                  className="px-4 py-2 rounded-lg bg-[#EAE7DF] hover:bg-[#E2DFD6] text-[#1D2629] text-xs font-semibold flex items-center space-x-1"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="px-6 py-2 rounded-lg bg-[#1D2629] hover:bg-[#C4663E] text-[#FCFBF8] text-[#FCFBF8] text-xs font-bold   disabled:opacity-50 flex items-center space-x-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Calculating Result...' : 'Submit Assessment'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Past Assessment History with expandable review */}
      {pastResults.length > 0 && (
        <div className="p-6 rounded-2xl bg-[#FCFBF8] border border-[#D8D5CC]">
          <h3 className="text-sm font-bold text-[#1D2629] mb-3">Your Assessment History</h3>
          <div className="space-y-2.5">
            {pastResults.map((pr) => {
              const isOpen = expandedHistoryId === pr.id;
              return (
                <div key={pr.id} className="rounded-xl bg-[#F5F4F0] border border-[#D8D5CC] overflow-hidden">
                  <button
                    onClick={() => setExpandedHistoryId(isOpen ? null : pr.id)}
                    className="w-full p-3 flex items-center justify-between text-xs hover:bg-[#FCFBF8] transition-colors"
                  >
                    <div className="text-left">
                      <span className="font-bold text-[#1D2629]">{pr.category}</span>
                      <span className="text-[10px] text-[#5A656A] block mt-0.5">
                        Completed: {new Date(pr.completed_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`font-bold ${pr.percentage >= 70 ? 'text-[#2F6F5E]' : 'text-[#9A6324]'}`}>
                        {pr.score}/{pr.total_questions} ({pr.percentage}%)
                      </span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-[#5A656A]" /> : <ChevronDown className="w-4 h-4 text-[#5A656A]" />}
                    </div>
                  </button>
                  {isOpen && pr.review && pr.review.length > 0 && (
                    <div className="p-3 pt-0 space-y-2 border-t border-[#D8D5CC]">
                      {pr.review.map((rev, rIdx) => (
                        <div key={rIdx} className="p-2.5 rounded-lg bg-[#FCFBF8] border border-[#D8D5CC] text-[11px] space-y-0.5">
                          <p className="text-[#1D2629] font-medium">{rev.question_text}</p>
                          <p className={rev.is_correct ? 'text-[#2F6F5E]' : 'text-[#C4663E]'}>
                            Answered: {rev.selected_answer} {rev.is_correct ? '✓' : `(Correct: ${rev.correct_answer})`}
                          </p>
                          {rev.explanation && <p className="text-[#5A656A]">{rev.explanation}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AssessmentsPage;
