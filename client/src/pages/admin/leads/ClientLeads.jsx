import React, { useState, useEffect } from 'react';
import LeadsHeader from './LeadsHeader';
import LeadsForm from './LeadsForm';
import LeadsBody from './LeadsBody';
<<<<<<< HEAD

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

=======
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
const authHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };
};
<<<<<<< HEAD

const ClientLeads = () => {
  const [allLeads, setAllLeads] = useState([]);
  const [contactLeads, setContactLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingContact, setLoadingContact] = useState(true);
  const [activeTab, setActiveTab] = useState('lead-gen');

=======
const ClientLeads = () => {
  const [allLeads, setAllLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lead-gen');
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/leads`, {
        headers: authHeaders()
      });
      const data = await res.json();
      setAllLeads(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
<<<<<<< HEAD

  const fetchContactLeads = async () => {
    setLoadingContact(true);
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        headers: authHeaders()
      });
      const data = await res.json();
      setContactLeads(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingContact(false);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchContactLeads();
  }, []);

=======
  useEffect(() => {
    fetchLeads();
  }, []);
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
  const handleDelete = async id => {
    try {
      await fetch(`${API_BASE}/api/leads/${id}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      setAllLeads(prev => prev.filter(l => l._id !== id));
    } catch (err) {
      console.error(err);
    }
  };
<<<<<<< HEAD

  const handleDeleteContactLead = async id => {
    try {
      await fetch(`${API_BASE}/api/contact/${id}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      setContactLeads(prev => prev.filter(l => l._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const leadGenLeads = allLeads.filter(l => l.type !== 'consultation');
  const bookConsultList = allLeads.filter(l => l.type === 'consultation');

  const TABS = [
    { id: 'lead-gen', label: '🎯 Quote Requests', count: leadGenLeads.length },
    { id: 'consult', label: '📅 Book Consultation', count: bookConsultList.length },
    { id: 'contact', label: '✉️ Contact Leads', count: contactLeads.length }
  ];

  return (
    <div className="max-w-5xl mx-auto mt-6">
      <LeadsHeader activeTab={activeTab} setActiveTab={setActiveTab} tabs={TABS} />
      <LeadsForm onRefreshAll={fetchLeads} />

      {activeTab === 'contact' ? (
        <div className="mt-4 space-y-3">
          {loadingContact ? (
            <p className="text-sm text-gray-500">Loading contact leads...</p>
          ) : contactLeads.length === 0 ? (
            <p className="text-sm text-gray-500">Koi contact lead nahi mila.</p>
          ) : (
            contactLeads.map(lead => (
              <div
                key={lead._id}
                className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm flex justify-between items-start gap-4"
              >
                <div className="text-sm space-y-1">
                  <p className="font-semibold text-gray-900">{lead.name} — {lead.email}</p>
                  <p className="text-gray-600">
                    {lead.projectScope} · {lead.budgetRange} · {lead.designTheme} · {lead.timeline}
                  </p>
                  <p className="text-gray-700">{lead.message}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(lead.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteContactLead(lead._id)}
                  className="text-xs font-semibold text-red-600 hover:text-red-800 shrink-0"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      ) : (
        <LeadsBody
          activeTab={activeTab}
          bookConsultList={bookConsultList}
          loadingC={loading}
          onDeleteConsultation={handleDelete}
          leadGenLeads={leadGenLeads}
          loadingLG={loading}
          onDeleteLeadGen={handleDelete}
        />
      )}
    </div>
  );
};

export default ClientLeads;
=======
  const leadGenLeads = allLeads.filter(l => l.type !== 'consultation');
  const bookConsultList = allLeads.filter(l => l.type === 'consultation');
  const TABS = [{
    id: 'lead-gen',
    label: '🎯 Quote Requests',
    count: leadGenLeads.length
  }, {
    id: 'consult',
    label: '📅 Book Consultation',
    count: bookConsultList.length
  }];
  return <div className="max-w-5xl mx-auto mt-6">
      <LeadsHeader activeTab={activeTab} setActiveTab={setActiveTab} tabs={TABS} />
      <LeadsForm onRefreshAll={fetchLeads} />
      <LeadsBody activeTab={activeTab} bookConsultList={bookConsultList} loadingC={loading} onDeleteConsultation={handleDelete} leadGenLeads={leadGenLeads} loadingLG={loading} onDeleteLeadGen={handleDelete} />
    </div>;
};
export default ClientLeads;
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
