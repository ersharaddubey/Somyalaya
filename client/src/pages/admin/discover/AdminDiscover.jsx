import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5001') + '/api/admin/discover';
const PORTFOLIO_API = (import.meta.env.VITE_API_URL || 'http://localhost:5001') + '/api/admin/portfolio';
const FAQS_PAGE_SIZE = 50;

const emptyForm = {
  questionText: '',
  answer: '',
  explanation: '',
  category: 'general'
};

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
});

const AdminDiscover = () => {
  const [tab, setTab] = useState('unanswered');
  const [unanswered, setUnanswered] = useState([]);
  const [allQuestions, setAllQuestions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [addForm, setAddForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  // Designer FAQs — paginated, flat list straight from backend
  const [designerFaqs, setDesignerFaqs] = useState([]);
  const [faqsLoading, setFaqsLoading] = useState(false);
  const [faqsLoadingMore, setFaqsLoadingMore] = useState(false);
  const [faqFilter, setFaqFilter] = useState('all');
  const [faqPage, setFaqPage] = useState(1);
  const [faqHasMore, setFaqHasMore] = useState(false);
  const [faqTotal, setFaqTotal] = useState(0);
  const [faqCounts, setFaqCounts] = useState({ all: 0, pending: 0, approved: 0 });

  // Archived FAQs (from deleted designers) — paginated, read-only, Q&A only
  const [archivedFaqs, setArchivedFaqs] = useState([]);
  const [archivedLoading, setArchivedLoading] = useState(false);
  const [archivedLoadingMore, setArchivedLoadingMore] = useState(false);
  const [archivedPage, setArchivedPage] = useState(1);
  const [archivedHasMore, setArchivedHasMore] = useState(false);
  const [archivedTotal, setArchivedTotal] = useState(0);

  useEffect(() => {
    fetchUnanswered();
    fetchAll();
  }, []);

  useEffect(() => {
    if (tab === 'designer') {
      fetchDesignerFaqs({ reset: true, status: faqFilter });
      fetchFaqCounts();
    }
    if (tab === 'archived') {
      fetchArchivedFaqs({ reset: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    if (tab === 'designer') {
      fetchDesignerFaqs({ reset: true, status: faqFilter });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [faqFilter]);

  const showToast = msg => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const fetchUnanswered = async () => {
    const res = await axios.get(`${API}/unanswered`, authHeader());
    setUnanswered(res.data);
  };

  const fetchAll = async () => {
    const res = await axios.get(`${API}/all`, authHeader());
    setAllQuestions(res.data);
  };

  const fetchDesignerFaqs = async ({ reset, status }) => {
    const nextPage = reset ? 1 : faqPage + 1;
    reset ? setFaqsLoading(true) : setFaqsLoadingMore(true);
    try {
      const res = await axios.get(`${PORTFOLIO_API}/faqs`, {
        ...authHeader(),
        params: { page: nextPage, limit: FAQS_PAGE_SIZE, status }
      });
      const data = res.data || {};
      const newFaqs = Array.isArray(data.faqs) ? data.faqs : (Array.isArray(data) ? data : []);

      setDesignerFaqs(prev => (reset ? newFaqs : [...prev, ...newFaqs]));
      setFaqPage(nextPage);
      setFaqHasMore(!!data.hasMore);
      setFaqTotal(data.total ?? newFaqs.length);
    } catch (err) {
      console.error(err);
      showToast('❌ FAQs load karne mein error');
    }
    reset ? setFaqsLoading(false) : setFaqsLoadingMore(false);
  };

  // Lightweight calls just to get counts for the three tab badges
  const fetchFaqCounts = async () => {
    try {
      const [allRes, pendingRes, approvedRes] = await Promise.all([
        axios.get(`${PORTFOLIO_API}/faqs`, { ...authHeader(), params: { page: 1, limit: 1, status: 'all' } }),
        axios.get(`${PORTFOLIO_API}/faqs`, { ...authHeader(), params: { page: 1, limit: 1, status: 'pending' } }),
        axios.get(`${PORTFOLIO_API}/faqs`, { ...authHeader(), params: { page: 1, limit: 1, status: 'approved' } }),
      ]);
      setFaqCounts({
        all: allRes.data?.total ?? 0,
        pending: pendingRes.data?.total ?? 0,
        approved: approvedRes.data?.total ?? 0,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const loadMoreFaqs = () => {
    if (faqsLoadingMore || !faqHasMore) return;
    fetchDesignerFaqs({ reset: false, status: faqFilter });
  };

  // Archived FAQs fetch — reset=true replaces list, reset=false appends (Load More)
  const fetchArchivedFaqs = async ({ reset }) => {
    const nextPage = reset ? 1 : archivedPage + 1;
    reset ? setArchivedLoading(true) : setArchivedLoadingMore(true);
    try {
      const res = await axios.get(`${PORTFOLIO_API}/faqs/archived`, {
        ...authHeader(),
        params: { page: nextPage, limit: FAQS_PAGE_SIZE }
      });
      const data = res.data || {};
      const newFaqs = Array.isArray(data.faqs) ? data.faqs : [];

      setArchivedFaqs(prev => (reset ? newFaqs : [...prev, ...newFaqs]));
      setArchivedPage(nextPage);
      setArchivedHasMore(!!data.hasMore);
      setArchivedTotal(data.total ?? newFaqs.length);
    } catch (err) {
      console.error(err);
      showToast('❌ Archived FAQs load karne mein error');
    }
    reset ? setArchivedLoading(false) : setArchivedLoadingMore(false);
  };

  const loadMoreArchivedFaqs = () => {
    if (archivedLoadingMore || !archivedHasMore) return;
    fetchArchivedFaqs({ reset: false });
  };

  const refreshFaqsAfterAction = () => {
    // counts change after approve/reject/delete — refresh badges
    fetchFaqCounts();
    // if current filter no longer matches (e.g. approving while viewing "pending"), re-pull page 1
    fetchDesignerFaqs({ reset: true, status: faqFilter });
  };

  const approveFaq = async (portfolioId, faqIdx) => {
    try {
      await axios.patch(`${PORTFOLIO_API}/${portfolioId}/faqs/${faqIdx}/approve`, {}, authHeader());
      showToast('✅ FAQ approved! Ab public ke liye visible hai.');
      refreshFaqsAfterAction();
    } catch {
      showToast('❌ Approve karne mein error');
    }
  };

  const rejectFaq = async (portfolioId, faqIdx) => {
    if (!window.confirm('Is FAQ ko reject karna hai?')) return;
    try {
      await axios.patch(`${PORTFOLIO_API}/${portfolioId}/faqs/${faqIdx}/reject`, {}, authHeader());
      showToast('🚫 FAQ reject kar diya gaya.');
      refreshFaqsAfterAction();
    } catch {
      showToast('❌ Reject karne mein error');
    }
  };

  const deleteFaq = async (portfolioId, faqIdx) => {
    if (!window.confirm('Is FAQ ko permanently delete karna hai?')) return;
    try {
      await axios.delete(`${PORTFOLIO_API}/${portfolioId}/faqs/${faqIdx}`, authHeader());
      showToast('🗑️ FAQ delete ho gaya.');
      refreshFaqsAfterAction();
    } catch {
      showToast('❌ Delete karne mein error');
    }
  };

  const startEdit = q => {
    setEditingId(q._id);
    setForm({
      questionText: q.questionText,
      answer: q.answer === 'PENDING' ? '' : q.answer,
      explanation: q.explanation || '',
      category: q.category || 'general'
    });
  };

  const saveAnswer = async id => {
    if (!form.answer) return showToast('⚠️ Answer required!');
    setLoading(true);
    try {
      await axios.patch(`${API}/answer/${id}`, form, authHeader());
      showToast('✅ Saved!');
      setEditingId(null);
      fetchUnanswered();
      fetchAll();
    } catch {
      showToast('❌ Error');
    }
    setLoading(false);
  };

  const deleteQuestion = async id => {
    if (!window.confirm('Delete?')) return;
    await axios.delete(`${API}/${id}`, authHeader());
    showToast('🗑️ Deleted!');
    fetchUnanswered();
    fetchAll();
  };

  const addQuestion = async () => {
    if (!addForm.questionText || !addForm.answer) return showToast('⚠️ Question aur answer required!');
    setLoading(true);
    try {
      await axios.post(`${API}/add`, addForm, authHeader());
      showToast('✅ Question added!');
      setAddForm(emptyForm);
      fetchAll();
    } catch {
      showToast('❌ Error');
    }
    setLoading(false);
  };

  const tabs = [
    { key: 'unanswered', label: `Unanswered (${unanswered.length})` },
    { key: 'all', label: `All Questions (${allQuestions.length})` },
    { key: 'add', label: '+ Add New' },
    { key: 'designer', label: `Designer FAQs${faqCounts.pending > 0 ? ` 🔴${faqCounts.pending}` : ''}` },
    { key: 'archived', label: `Archived FAQs (${archivedTotal})` },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {toast && (
        <div className="fixed top-6 right-6 bg-[#1a2d3b] border border-white/20 text-white px-5 py-3 rounded-xl shadow-2xl z-50 text-xs font-black uppercase tracking-widest backdrop-blur-md">
          {toast}
        </div>
      )}

      <div>
        <div className="text-[10px] text-white/50 font-black uppercase tracking-[0.3em] mb-1">Knowledge Base / Community</div>
        <h1 className="text-3xl font-black uppercase tracking-wide text-white">Discover Q&A Manager</h1>
        <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mt-1">
          User ke unanswered questions ka jawab do, naye questions add karo, ya designer FAQs approve karo
        </p>
      </div>

      <div className="flex gap-1.5 mb-6 flex-wrap bg-black/20 p-1.5 rounded-xl border border-border-glass-subtle/40 backdrop-blur-md">
        {tabs.map(t => (
          <div
            key={t.key}
            role="button"
            tabIndex={0}
            onClick={() => setTab(t.key)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setTab(t.key); }}
            className={`px-4 py-2.5 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all duration-150 cursor-pointer select-none ${
              tab === t.key
                ? t.key === 'designer'
                  ? 'bg-violet-600 text-white font-black shadow-md border border-violet-500/50'
                  : t.key === 'archived'
                    ? 'bg-slate-500 text-white font-black shadow-md border border-slate-400/50'
                    : 'bg-white text-[#152530] font-black shadow-md'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            {t.label}
          </div>
        ))}
      </div>

      {tab === 'unanswered' && (
        <div className="space-y-4">
          {unanswered.length === 0 && (
            <div className="bg-glass-sidebar rounded-2xl p-16 text-center border border-border-glass-subtle shadow-glass-depth">
              <p className="text-white/30 text-xs uppercase font-black tracking-widest">Koi unanswered question nahi hai 🎉</p>
            </div>
          )}
          {unanswered.map(q => (
            <div key={q._id} className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl p-6 shadow-glass-depth hover:-translate-y-0.5 transition-all duration-200">
              {editingId === q._id ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-white/40 uppercase tracking-widest block">Question Title</label>
                    <input
                      value={form.questionText}
                      onChange={e => setForm({ ...form, questionText: e.target.value })}
                      className="w-full bg-black/20 border border-border-glass-subtle text-white rounded-xl px-4 py-2.5 text-xs font-medium focus:border-white/30 outline-none"
                      placeholder="Question"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-white/40 uppercase tracking-widest block">Your Official Resolution</label>
                    <textarea
                      value={form.answer}
                      onChange={e => setForm({ ...form, answer: e.target.value })}
                      rows={3}
                      className="w-full bg-black/20 border border-white/30 text-white rounded-xl px-4 py-2.5 text-xs font-medium outline-none"
                      placeholder="Answer likhо..."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-white/40 uppercase tracking-widest block">In-depth Explanation (Optional)</label>
                    <input
                      value={form.explanation}
                      onChange={e => setForm({ ...form, explanation: e.target.value })}
                      className="w-full bg-black/20 border border-border-glass-subtle text-white rounded-xl px-4 py-2.5 text-xs font-medium focus:border-white/30 outline-none"
                      placeholder="Explanation"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-white/40 uppercase tracking-widest block">Category System Tag</label>
                    <input
                      value={form.category}
                      onChange={e => setForm({ ...form, category: e.target.value })}
                      className="w-full bg-black/20 border border-border-glass-subtle text-white rounded-xl px-4 py-2.5 text-xs font-medium focus:border-white/30 outline-none"
                      placeholder="Category"
                    />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => saveAnswer(q._id)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') saveAnswer(q._id); }}
                      className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer select-none ${
                        loading
                          ? 'opacity-40 cursor-not-allowed bg-white/5 border-border-glass-subtle text-white/40'
                          : 'bg-white text-[#152530] border-white hover:bg-white/90 shadow-md'
                      }`}
                    >
                      {loading ? '...' : 'Save Response'}
                    </div>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setEditingId(null)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setEditingId(null); }}
                      className="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-white/5 text-white/60 border border-border-glass-subtle hover:bg-white/10 transition cursor-pointer select-none"
                    >
                      Cancel
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-start gap-4 flex-wrap sm:flex-nowrap">
                  <div className="space-y-2">
                    <p className="text-sm font-black text-white uppercase tracking-wide">{q.questionText}</p>
                    <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider">Submitted On: {new Date(q.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="flex gap-2 shrink-0 w-full sm:w-auto">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => startEdit(q)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') startEdit(q); }}
                      className="px-4 py-2 bg-white text-[#152530] border border-white hover:bg-white/90 rounded-xl text-xs font-black uppercase tracking-widest transition cursor-pointer select-none text-center flex-1 sm:flex-initial"
                    >
                      Answer
                    </div>
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => deleteQuestion(q._id)}
                      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') deleteQuestion(q._id); }}
                      className="px-4 py-2 bg-white/5 text-red-400 border border-border-glass-subtle hover:bg-red-500/10 hover:border-red-500/20 rounded-xl text-xs font-black uppercase tracking-widest transition cursor-pointer select-none text-center flex-1 sm:flex-initial"
                    >
                      Delete
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'all' && (
        <div className="space-y-3">
          {allQuestions.map(q => (
            <div
              key={q._id}
              className={`border rounded-2xl p-5 flex justify-between items-start gap-4 shadow-glass-depth transition-all duration-200 ${
                q.answer === 'PENDING' ? 'border-amber-500/30 bg-amber-500/5' : 'border-border-glass-subtle bg-glass-sidebar'
              }`}
            >
              <div className="flex-1 space-y-3">
                <p className="text-sm font-black text-white uppercase tracking-wide">{q.questionText}</p>
                <div className="text-xs text-white/70 bg-black/10 px-4 py-3 rounded-xl border border-border-glass-subtle/40 leading-relaxed font-medium">
                  {q.answer === 'PENDING' ? '⏳ Unanswered request within repository' : q.answer}
                </div>
                <span className="text-[9px] font-black px-2.5 py-1 rounded-md bg-white/5 text-white/50 border border-border-glass-subtle uppercase tracking-widest inline-block">{q.category}</span>
              </div>
              <div className="flex gap-2 shrink-0">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => { setTab('unanswered'); startEdit(q); }}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { setTab('unanswered'); startEdit(q); } }}
                  className="px-3 py-2 bg-white/5 text-white/70 border border-border-glass-subtle hover:bg-white/10 rounded-lg text-xs font-black uppercase tracking-widest transition cursor-pointer select-none"
                >
                  Edit
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => deleteQuestion(q._id)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') deleteQuestion(q._id); }}
                  className="px-3 py-2 bg-white/5 text-red-400 border border-border-glass-subtle hover:bg-red-500/10 rounded-lg text-xs font-black uppercase tracking-widest transition cursor-pointer select-none"
                >
                  Delete
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'add' && (
        <div className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl p-6 space-y-4 shadow-glass-depth">
          <h2 className="font-black text-base text-white uppercase tracking-wider">Naya Question Add Karo</h2>

          <div className="space-y-1">
            <label className="text-[9px] font-black text-white/40 uppercase tracking-widest block">Question Text</label>
            <input
              value={addForm.questionText}
              onChange={e => setAddForm({ ...addForm, questionText: e.target.value })}
              className="w-full bg-black/20 border border-border-glass-subtle text-white rounded-xl px-4 py-2.5 text-xs font-medium focus:border-white/30 outline-none placeholder:text-white/20"
              placeholder="Question text..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black text-white/40 uppercase tracking-widest block">Official Answer</label>
            <textarea
              value={addForm.answer}
              onChange={e => setAddForm({ ...addForm, answer: e.target.value })}
              rows={3}
              className="w-full bg-black/20 border border-border-glass-subtle text-white rounded-xl px-4 py-2.5 text-xs font-medium focus:border-white/30 outline-none placeholder:text-white/20"
              placeholder="Official resolution response..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black text-white/40 uppercase tracking-widest block">Explanation (Optional)</label>
            <input
              value={addForm.explanation}
              onChange={e => setAddForm({ ...addForm, explanation: e.target.value })}
              className="w-full bg-black/20 border border-border-glass-subtle text-white rounded-xl px-4 py-2.5 text-xs font-medium focus:border-white/30 outline-none placeholder:text-white/20"
              placeholder="In-depth logic parameters..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black text-white/40 uppercase tracking-widest block">Category Tag</label>
            <input
              value={addForm.category}
              onChange={e => setAddForm({ ...addForm, category: e.target.value })}
              className="w-full bg-black/20 border border-border-glass-subtle text-white rounded-xl px-4 py-2.5 text-xs font-medium focus:border-white/30 outline-none placeholder:text-white/20"
              placeholder="general, tech, layout etc."
            />
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={addQuestion}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') addQuestion(); }}
            className={`w-full text-center py-3.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer select-none ${
              loading ? 'opacity-40 cursor-not-allowed bg-white/5 border-border-glass-subtle' : 'bg-white text-[#152530] border-white hover:bg-white/90 shadow-md'
            }`}
          >
            {loading ? 'Adding Parameters...' : 'Add Parameter Question'}
          </div>
        </div>
      )}

      {tab === 'designer' && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total FAQs', value: faqCounts.all, color: 'bg-glass-sidebar border-border-glass-subtle text-white' },
              { label: 'Pending', value: faqCounts.pending, color: 'bg-amber-500/10 border-amber-500/20 text-amber-400' },
              { label: 'Approved', value: faqCounts.approved, color: 'bg-glass-leads border-emerald-500/20 text-emerald-400' },
            ].map(s => (
              <div key={s.label} className={`${s.color.split(' ')[0]} border ${s.color.split(' ')[1]} rounded-xl p-4 text-center shadow-glass-depth`}>
                <p className={`text-2xl font-black ${s.color.split(' ')[2]} font-mono`}>{s.value}</p>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-wider mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-1.5 bg-black/20 p-1 rounded-xl w-max border border-border-glass-subtle/40">
            {[
              { key: 'all', label: `All (${faqCounts.all})` },
              { key: 'pending', label: `⏳ Pending (${faqCounts.pending})` },
              { key: 'approved', label: `✅ Approved (${faqCounts.approved})` },
            ].map(f => (
              <div
                key={f.key}
                role="button"
                tabIndex={0}
                onClick={() => setFaqFilter(f.key)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setFaqFilter(f.key); }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer select-none ${
                  faqFilter === f.key ? 'bg-violet-600 text-white shadow-md' : 'text-white/40 hover:text-white'
                }`}
              >
                {f.label}
              </div>
            ))}
          </div>

          {faqsLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-t border-t-white/60 border-white/10" />
            </div>
          ) : designerFaqs.length === 0 ? (
            <div className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl p-16 text-center shadow-glass-depth">
              <p className="text-white/30 text-xs uppercase font-black tracking-widest">
                {faqFilter === 'pending' ? 'Koi pending FAQ nahi hai 🎉' : 'Koi FAQ nahi mila'}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {designerFaqs.map(faq => (
                  <div
                    key={faq.faqId || `${faq.portfolioId}-${faq.faqIdx}`}
                    className={`bg-glass-sidebar border rounded-2xl p-5 transition-all shadow-glass-depth ${
                      faq.isApproved ? 'border-emerald-500/20' : 'border-amber-500/20 bg-amber-500/2'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span
                        className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md border ${
                          faq.isApproved ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                        }`}
                      >
                        {faq.isApproved ? 'Approved' : 'Pending'}
                      </span>
                      <span className="text-[9px] font-bold text-white/50 bg-white/5 border border-border-glass-subtle px-2.5 py-1 rounded-md uppercase tracking-wider">
                        👤 {faq.designerName || 'Unknown Designer'}
                      </span>
                      {faq.category && (
                        <span className="text-[9px] font-bold text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2.5 py-1 rounded-md uppercase tracking-wider">
                          {faq.category}{faq.subCategory ? ` › ${faq.subCategory}` : ''}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 mt-3">
                      <p className="text-sm font-black text-white uppercase tracking-wide">Q: {faq.question}</p>
                      <p className="text-xs text-white/70 leading-relaxed bg-black/10 p-3 rounded-xl border border-border-glass-subtle/40 font-medium">A: {faq.answer}</p>
                    </div>

                    <div className="flex gap-2 mt-5 pt-4 border-t border-border-glass-subtle/50">
                      {!faq.isApproved ? (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => approveFaq(faq.portfolioId, faq.faqIdx)}
                          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') approveFaq(faq.portfolioId, faq.faqIdx); }}
                          className="bg-emerald-500 text-[#152530] px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-md transition-all cursor-pointer select-none"
                        >
                          ✓ Approve & Publish
                        </div>
                      ) : (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => rejectFaq(faq.portfolioId, faq.faqIdx)}
                          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') rejectFaq(faq.portfolioId, faq.faqIdx); }}
                          className="bg-white/5 text-white/60 border border-border-glass-subtle px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer select-none"
                        >
                          🚫 Unpublish
                        </div>
                      )}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => deleteFaq(faq.portfolioId, faq.faqIdx)}
                        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') deleteFaq(faq.portfolioId, faq.faqIdx); }}
                        className="bg-white/5 text-red-400 border border-border-glass-subtle hover:bg-red-500/10 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer select-none"
                      >
                        Delete
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Load More */}
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider">
                  Showing {designerFaqs.length} of {faqTotal}
                </p>
                {faqHasMore && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={loadMoreFaqs}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') loadMoreFaqs(); }}
                    className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer select-none ${
                      faqsLoadingMore
                        ? 'opacity-40 cursor-not-allowed bg-white/5 border-border-glass-subtle text-white/40'
                        : 'bg-white/5 text-white border border-border-glass-subtle hover:bg-white/10'
                    }`}
                  >
                    {faqsLoadingMore ? 'Loading...' : 'Load More'}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'archived' && (
        <div className="space-y-5">
          <div className="bg-slate-500/10 border border-slate-400/20 rounded-xl p-4">
            <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider">
              🗂️ Ye woh approved FAQs hain jinke designer profile delete ho chuki hai. Sirf Question aur Answer preserve kiya gaya hai — read-only.
            </p>
          </div>

          {archivedLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-t border-t-white/60 border-white/10" />
            </div>
          ) : archivedFaqs.length === 0 ? (
            <div className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl p-16 text-center shadow-glass-depth">
              <p className="text-white/30 text-xs uppercase font-black tracking-widest">Koi archived FAQ nahi hai</p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {archivedFaqs.map(faq => (
                  <div
                    key={faq._id}
                    className="bg-glass-sidebar border border-border-glass-subtle rounded-2xl p-5 shadow-glass-depth"
                  >
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md border bg-slate-500/10 border-slate-400/20 text-slate-300">
                        Archived
                      </span>
                      {faq.archivedAt && (
                        <span className="text-[9px] font-bold text-white/40 bg-white/5 border border-border-glass-subtle px-2.5 py-1 rounded-md uppercase tracking-wider">
                          {new Date(faq.archivedAt).toLocaleDateString('en-IN')}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 mt-3">
                      <p className="text-sm font-black text-white uppercase tracking-wide">Q: {faq.question}</p>
                      <p className="text-xs text-white/70 leading-relaxed bg-black/10 p-3 rounded-xl border border-border-glass-subtle/40 font-medium">A: {faq.answer}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Load More */}
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-[10px] text-white/30 font-bold uppercase tracking-wider">
                  Showing {archivedFaqs.length} of {archivedTotal}
                </p>
                {archivedHasMore && (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={loadMoreArchivedFaqs}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') loadMoreArchivedFaqs(); }}
                    className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer select-none ${
                      archivedLoadingMore
                        ? 'opacity-40 cursor-not-allowed bg-white/5 border-border-glass-subtle text-white/40'
                        : 'bg-white/5 text-white border border-border-glass-subtle hover:bg-white/10'
                    }`}
                  >
                    {archivedLoadingMore ? 'Loading...' : 'Load More'}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDiscover;