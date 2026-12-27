import React, { useState, useEffect, useCallback } from 'react';
import axios from '../../../api/axios';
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
  const [designerFaqs, setDesignerFaqs] = useState([]);
  const [faqsLoading, setFaqsLoading] = useState(false);
  const [faqsLoadingMore, setFaqsLoadingMore] = useState(false);
  const [faqFilter, setFaqFilter] = useState('all');
  const [faqPage, setFaqPage] = useState(1);
  const [faqHasMore, setFaqHasMore] = useState(false);
  const [faqTotal, setFaqTotal] = useState(0);
  const [faqCounts, setFaqCounts] = useState({
    all: 0,
    pending: 0,
    approved: 0
  });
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
      fetchDesignerFaqs({
        reset: true,
        status: faqFilter
      });
      fetchFaqCounts();
    }
    if (tab === 'archived') {
      fetchArchivedFaqs({
        reset: true
      });
    }
  }, [tab]);
  useEffect(() => {
    if (tab === 'designer') {
      fetchDesignerFaqs({
        reset: true,
        status: faqFilter
      });
    }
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
  const fetchDesignerFaqs = async ({
    reset,
    status
  }) => {
    const nextPage = reset ? 1 : faqPage + 1;
    reset ? setFaqsLoading(true) : setFaqsLoadingMore(true);
    try {
      const res = await axios.get(`${PORTFOLIO_API}/faqs`, {
        ...authHeader(),
        params: {
          page: nextPage,
          limit: FAQS_PAGE_SIZE,
          status
        }
      });
      const data = res.data || {};
      const newFaqs = Array.isArray(data.faqs) ? data.faqs : Array.isArray(data) ? data : [];
      setDesignerFaqs(prev => reset ? newFaqs : [...prev, ...newFaqs]);
      setFaqPage(nextPage);
      setFaqHasMore(!!data.hasMore);
      setFaqTotal(data.total ?? newFaqs.length);
    } catch (err) {
      console.error(err);
      showToast('❌ FAQs load karne mein error');
    }
    reset ? setFaqsLoading(false) : setFaqsLoadingMore(false);
  };
  const fetchFaqCounts = async () => {
    try {
      const [allRes, pendingRes, approvedRes] = await Promise.all([axios.get(`${PORTFOLIO_API}/faqs`, {
        ...authHeader(),
        params: {
          page: 1,
          limit: 1,
          status: 'all'
        }
      }), axios.get(`${PORTFOLIO_API}/faqs`, {
        ...authHeader(),
        params: {
          page: 1,
          limit: 1,
          status: 'pending'
        }
      }), axios.get(`${PORTFOLIO_API}/faqs`, {
        ...authHeader(),
        params: {
          page: 1,
          limit: 1,
          status: 'approved'
        }
      })]);
      setFaqCounts({
        all: allRes.data?.total ?? 0,
        pending: pendingRes.data?.total ?? 0,
        approved: approvedRes.data?.total ?? 0
      });
    } catch (err) {
      console.error(err);
    }
  };
  const loadMoreFaqs = () => {
    if (faqsLoadingMore || !faqHasMore) return;
    fetchDesignerFaqs({
      reset: false,
      status: faqFilter
    });
  };
  const fetchArchivedFaqs = async ({
    reset
  }) => {
    const nextPage = reset ? 1 : archivedPage + 1;
    reset ? setArchivedLoading(true) : setArchivedLoadingMore(true);
    try {
      const res = await axios.get(`${PORTFOLIO_API}/faqs/archived`, {
        ...authHeader(),
        params: {
          page: nextPage,
          limit: FAQS_PAGE_SIZE
        }
      });
      const data = res.data || {};
      const newFaqs = Array.isArray(data.faqs) ? data.faqs : [];
      setArchivedFaqs(prev => reset ? newFaqs : [...prev, ...newFaqs]);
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
    fetchArchivedFaqs({
      reset: false
    });
  };
  const refreshFaqsAfterAction = () => {
    fetchFaqCounts();
    fetchDesignerFaqs({
      reset: true,
      status: faqFilter
    });
  };
  const approveFaq = async (portfolioId, faqIdx) => {
    try {
      await axios.patch(`${PORTFOLIO_API}/${portfolioId}/faqs/${faqIdx}/approve`, {}, authHeader());
      showToast('✅ FAQ approved! It is now visible to the public.');
      refreshFaqsAfterAction();
    } catch {
      showToast('❌ Approve karne mein error');
    }
  };
  const rejectFaq = async (portfolioId, faqIdx) => {
    if (!window.confirm('Do you want to reject this FAQ?')) return;
    try {
      await axios.patch(`${PORTFOLIO_API}/${portfolioId}/faqs/${faqIdx}/reject`, {}, authHeader());
      showToast('🚫 FAQ has been rejected.');
      refreshFaqsAfterAction();
    } catch {
      showToast('❌ Reject karne mein error');
    }
  };
  const deleteFaq = async (portfolioId, faqIdx) => {
    if (!window.confirm('Do you want to permanently delete this FAQ?')) return;
    try {
      await axios.delete(`${PORTFOLIO_API}/${portfolioId}/faqs/${faqIdx}`, authHeader());
      showToast('🗑️ FAQ deleted.');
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
  const tabs = [{
    key: 'unanswered',
    label: `Unanswered (${unanswered.length})`
  }, {
    key: 'all',
    label: `All Questions (${allQuestions.length})`
  }, {
    key: 'add',
    label: '+ Add New'
  }, {
    key: 'designer',
    label: `Designer FAQs${faqCounts.pending > 0 ? ` 🔴${faqCounts.pending}` : ''}`
  }, {
    key: 'archived',
    label: `Archived FAQs (${archivedTotal})`
  }];
  return <div className="max-w-4xl mx-auto space-y-6">
      {toast && <div className="fixed top-6 right-6 border px-5 py-3 rounded-xl shadow-2xl z-50 text-xs font-black uppercase tracking-widest ">
          {toast}
        </div>}

      <div>
        <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-1">Knowledge Base / Community</div>
        <h1 className="text-3xl font-black uppercase tracking-wide">Discover Q&A Manager</h1>
        <p className="text-xs font-semibold uppercase tracking-wider mt-1">
          Answer users' unanswered questions, add new questions, or approve designer FAQs
        </p>
      </div>

      <div className="flex gap-1.5 mb-6 flex-wrap p-1.5 rounded-xl border ">
        {tabs.map(t => <div key={t.key} role="button" tabIndex={0} onClick={() => setTab(t.key)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') setTab(t.key);
      }} className={`px-4 py-2.5 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all duration-150 cursor-pointer select-none ${tab === t.key ? 'bg-brand-soft text-brand border border-brand font-black shadow-sm' : 'bg-surface text-ink border border-line hover:bg-surface-soft'}`}>
            {t.label}
          </div>)}
      </div>

      {tab === 'unanswered' && <div className="space-y-4">
          {unanswered.length === 0 && <div className="bg-surface rounded-2xl p-16 text-center border">
              <p className="text-xs uppercase font-black tracking-widest">There is no unanswered question 🎉</p>
            </div>}
          {unanswered.map(q => <div key={q._id} className="bg-surface text-ink border border-line rounded-2xl p-6 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
              {editingId === q._id ? <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest block">Question Title</label>
                    <input value={form.questionText} onChange={e => setForm({
              ...form,
              questionText: e.target.value
            })} className="w-full bg-surface text-ink placeholder:text-muted border border-line rounded-xl px-4 py-2.5 text-xs font-medium outline-none focus:border-brand" placeholder="Question" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest block">Your Official Resolution</label>
                    <textarea value={form.answer} onChange={e => setForm({
              ...form,
              answer: e.target.value
            })} rows={3} className="w-full bg-surface text-ink placeholder:text-muted border border-line rounded-xl px-4 py-2.5 text-xs font-medium outline-none focus:border-brand" placeholder="Answer likhо..." />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest block">In-depth Explanation (Optional)</label>
                    <input value={form.explanation} onChange={e => setForm({
              ...form,
              explanation: e.target.value
            })} className="w-full border rounded-xl px-4 py-2.5 text-xs font-medium outline-none" placeholder="Explanation" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest block">Category System Tag</label>
                    <input value={form.category} onChange={e => setForm({
              ...form,
              category: e.target.value
            })} className="w-full border rounded-xl px-4 py-2.5 text-xs font-medium outline-none" placeholder="Category" />
                  </div>

                  <div className="flex gap-2 pt-1">
                    <div role="button" tabIndex={0} onClick={() => saveAnswer(q._id)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') saveAnswer(q._id);
            }} className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer select-none ${loading ? 'opacity-40 cursor-not-allowed bg-surface  ' : 'bg-surface   bg-surface shadow-md'}`}>
                      {loading ? '...' : 'Save Response'}
                    </div>
                    <div role="button" tabIndex={0} onClick={() => setEditingId(null)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') setEditingId(null);
            }} className="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-surface border bg-surface transition cursor-pointer select-none">
                      Cancel
                    </div>
                  </div>
                </div> : <div className="flex justify-between items-start gap-4 flex-wrap sm:flex-nowrap">
                  <div className="space-y-2">
                    <p className="text-sm font-black uppercase tracking-wide">{q.questionText}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider">Submitted On: {new Date(q.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="flex gap-2 shrink-0 w-full sm:w-auto">
                    <div role="button" tabIndex={0} onClick={() => startEdit(q)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') startEdit(q);
            }} className="px-4 py-2 bg-surface border bg-surface rounded-xl text-xs font-black uppercase tracking-widest transition cursor-pointer select-none text-center flex-1 sm:flex-initial">
                      Answer
                    </div>
                    <div role="button" tabIndex={0} onClick={() => deleteQuestion(q._id)} onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') deleteQuestion(q._id);
            }} className="px-4 py-2 bg-surface border rounded-xl text-xs font-black uppercase tracking-widest transition cursor-pointer select-none text-center flex-1 sm:flex-initial">
                      Delete
                    </div>
                  </div>
                </div>}
            </div>)}
        </div>}

      {tab === 'all' && <div className="space-y-3">
          {allQuestions.map(q => <div key={q._id} className={`border rounded-2xl p-5 flex justify-between items-start gap-4  transition-all duration-200 ${q.answer === 'PENDING' ? ' ' : ' bg-surface'}`}>
              <div className="flex-1 space-y-3">
                <p className="text-sm font-black uppercase tracking-wide">{q.questionText}</p>
                <div className="text-xs px-4 py-3 rounded-xl border leading-relaxed font-medium">
                  {q.answer === 'PENDING' ? '⏳ Unanswered request within repository' : q.answer}
                </div>
                <span className="text-[9px] font-black px-2.5 py-1 rounded-md bg-surface border uppercase tracking-widest inline-block">{q.category}</span>
              </div>
              <div className="flex gap-2 shrink-0">
                <div role="button" tabIndex={0} onClick={() => {
            setTab('unanswered');
            startEdit(q);
          }} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') {
              setTab('unanswered');
              startEdit(q);
            }
          }} className="px-3 py-2 bg-surface border bg-surface rounded-lg text-xs font-black uppercase tracking-widest transition cursor-pointer select-none">
                  Edit
                </div>
                <div role="button" tabIndex={0} onClick={() => deleteQuestion(q._id)} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') deleteQuestion(q._id);
          }} className="px-3 py-2 bg-surface border rounded-lg text-xs font-black uppercase tracking-widest transition cursor-pointer select-none">
                  Delete
                </div>
              </div>
            </div>)}
        </div>}

      {tab === 'add' && <div className="bg-surface border rounded-2xl p-6 space-y-4">
          <h2 className="font-black text-base uppercase tracking-wider">Add a New Question</h2>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest block">Question Text</label>
            <input value={addForm.questionText} onChange={e => setAddForm({
          ...addForm,
          questionText: e.target.value
        })} className="w-full border rounded-xl px-4 py-2.5 text-xs font-medium outline-none" placeholder="Question text..." />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest block">Official Answer</label>
            <textarea value={addForm.answer} onChange={e => setAddForm({
          ...addForm,
          answer: e.target.value
        })} rows={3} className="w-full border rounded-xl px-4 py-2.5 text-xs font-medium outline-none" placeholder="Official resolution response..." />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest block">Explanation (Optional)</label>
            <input value={addForm.explanation} onChange={e => setAddForm({
          ...addForm,
          explanation: e.target.value
        })} className="w-full border rounded-xl px-4 py-2.5 text-xs font-medium outline-none" placeholder="In-depth logic parameters..." />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase tracking-widest block">Category Tag</label>
            <input value={addForm.category} onChange={e => setAddForm({
          ...addForm,
          category: e.target.value
        })} className="w-full border rounded-xl px-4 py-2.5 text-xs font-medium outline-none" placeholder="general, tech, layout etc." />
          </div>

          <div role="button" tabIndex={0} onClick={addQuestion} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') addQuestion();
      }} className={`w-full text-center py-3.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer select-none ${loading ? 'opacity-40 cursor-not-allowed bg-surface ' : 'bg-surface   bg-surface shadow-md'}`}>
            {loading ? 'Adding Parameters...' : 'Add Parameter Question'}
          </div>
        </div>}

      {tab === 'designer' && <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {[{
          label: 'Total FAQs',
          value: faqCounts.all,
          color: 'bg-surface  '
        }, {
          label: 'Pending',
          value: faqCounts.pending,
          color: '  '
        }, {
          label: 'Approved',
          value: faqCounts.approved,
          color: 'bg-surface  '
        }].map(s => <div key={s.label} className={`${s.color.split(' ')[0]} border ${s.color.split(' ')[1]} rounded-xl p-4 text-center `}>
                <p className={`text-2xl font-black ${s.color.split(' ')[2]} font-mono`}>{s.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider mt-1">{s.label}</p>
              </div>)}
          </div>

          <div className="flex gap-1.5 p-1 rounded-xl w-max border">
            {[{
          key: 'all',
          label: `All (${faqCounts.all})`
        }, {
          key: 'pending',
          label: `⏳ Pending (${faqCounts.pending})`
        }, {
          key: 'approved',
          label: `✅ Approved (${faqCounts.approved})`
        }].map(f => <div key={f.key} role="button" tabIndex={0} onClick={() => setFaqFilter(f.key)} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') setFaqFilter(f.key);
        }} className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer select-none ${faqFilter === f.key ? '  shadow-md' : ' '}`}>
                {f.label}
              </div>)}
          </div>

          {faqsLoading ? <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-t" />
            </div> : designerFaqs.length === 0 ? <div className="bg-surface border rounded-2xl p-16 text-center">
              <p className="text-xs uppercase font-black tracking-widest">
                {faqFilter === 'pending' ? 'There is no pending FAQ 🎉' : 'No FAQ found'}
              </p>
            </div> : <>
              <div className="space-y-4">
                {designerFaqs.map(faq => <div key={faq.faqId || `${faq.portfolioId}-${faq.faqIdx}`} className={`bg-surface border rounded-2xl p-5 transition-all  ${faq.isApproved ? '' : ' '}`}>
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md border ${faq.isApproved ? '  ' : '  '}`}>
                        {faq.isApproved ? 'Approved' : 'Pending'}
                      </span>
                      <span className="text-[9px] font-bold bg-surface border px-2.5 py-1 rounded-md uppercase tracking-wider">
                        👤 {faq.designerName || 'Unknown Designer'}
                      </span>
                      {faq.category && <span className="text-[9px] font-bold border px-2.5 py-1 rounded-md uppercase tracking-wider">
                          {faq.category}{faq.subCategory ? ` › ${faq.subCategory}` : ''}
                        </span>}
                    </div>

                    <div className="space-y-2 mt-3">
                      <p className="text-sm font-black uppercase tracking-wide">Q: {faq.question}</p>
                      <p className="text-xs leading-relaxed p-3 rounded-xl border font-medium">A: {faq.answer}</p>
                    </div>

                    <div className="flex gap-2 mt-5 pt-4 border-t">
                      {!faq.isApproved ? <div role="button" tabIndex={0} onClick={() => approveFaq(faq.portfolioId, faq.faqIdx)} onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') approveFaq(faq.portfolioId, faq.faqIdx);
              }} className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest shadow-md transition-all cursor-pointer select-none">
                          ✓ Approve & Publish
                        </div> : <div role="button" tabIndex={0} onClick={() => rejectFaq(faq.portfolioId, faq.faqIdx)} onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') rejectFaq(faq.portfolioId, faq.faqIdx);
              }} className="bg-surface border px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer select-none">
                          🚫 Unpublish
                        </div>}
                      <div role="button" tabIndex={0} onClick={() => deleteFaq(faq.portfolioId, faq.faqIdx)} onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') deleteFaq(faq.portfolioId, faq.faqIdx);
              }} className="bg-surface border px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer select-none">
                        Delete
                      </div>
                    </div>
                  </div>)}
              </div>

              {}
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-[10px] font-bold uppercase tracking-wider">
                  Showing {designerFaqs.length} of {faqTotal}
                </p>
                {faqHasMore && <div role="button" tabIndex={0} onClick={loadMoreFaqs} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') loadMoreFaqs();
          }} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer select-none ${faqsLoadingMore ? 'opacity-40 cursor-not-allowed bg-surface  ' : 'bg-surface  border  bg-surface'}`}>
                    {faqsLoadingMore ? 'Loading...' : 'Load More'}
                  </div>}
              </div>
            </>}
        </div>}

      {tab === 'archived' && <div className="space-y-5">
          <div className="border rounded-xl p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider">
              🗂️ These are approved FAQs whose designer profile has been deleted. Only the Question and Answer have been preserved — read-only.
            </p>
          </div>

          {archivedLoading ? <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-8 w-8 border-t" />
            </div> : archivedFaqs.length === 0 ? <div className="bg-surface border rounded-2xl p-16 text-center">
              <p className="text-xs uppercase font-black tracking-widest">There is no archived FAQ</p>
            </div> : <>
              <div className="space-y-4">
                {archivedFaqs.map(faq => <div key={faq._id} className="bg-surface border rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md border">
                        Archived
                      </span>
                      {faq.archivedAt && <span className="text-[9px] font-bold bg-surface border px-2.5 py-1 rounded-md uppercase tracking-wider">
                          {new Date(faq.archivedAt).toLocaleDateString('en-IN')}
                        </span>}
                    </div>

                    <div className="space-y-2 mt-3">
                      <p className="text-sm font-black uppercase tracking-wide">Q: {faq.question}</p>
                      <p className="text-xs leading-relaxed p-3 rounded-xl border font-medium">A: {faq.answer}</p>
                    </div>
                  </div>)}
              </div>

              {}
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-[10px] font-bold uppercase tracking-wider">
                  Showing {archivedFaqs.length} of {archivedTotal}
                </p>
                {archivedHasMore && <div role="button" tabIndex={0} onClick={loadMoreArchivedFaqs} onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ' ') loadMoreArchivedFaqs();
          }} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest border transition-all cursor-pointer select-none ${archivedLoadingMore ? 'opacity-40 cursor-not-allowed bg-surface  ' : 'bg-surface  border  bg-surface'}`}>
                    {archivedLoadingMore ? 'Loading...' : 'Load More'}
                  </div>}
              </div>
            </>}
        </div>}
    </div>;
};
export default AdminDiscover;