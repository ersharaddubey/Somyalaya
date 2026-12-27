import React, { useState, useEffect } from 'react';
import LeadsHeader from './LeadsHeader';
import LeadsForm from './LeadsForm';
import LeadsBody from './LeadsBody';
import authFetch from '../../../utils/authFetch';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const authHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };
};

const ClientLeads = () => {
  const [allLeads, setAllLeads] = useState([]);
  const [contactLeads, setContactLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingContact, setLoadingContact] = useState(true);
  const [activeTab, setActiveTab] = useState('lead-gen');

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await authFetch(`${API_BASE}/api/leads`, {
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

  const fetchContactLeads = async () => {
    setLoadingContact(true);
    try {
      const res = await authFetch(`${API_BASE}/api/contact`, {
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

  const handleDelete = async id => {
    try {
      await authFetch(`${API_BASE}/api/leads/${id}`, {
        method: 'DELETE',
        headers: authHeaders()
      });
      setAllLeads(prev => prev.filter(l => l._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteContactLead = async id => {
    try {
      await authFetch(`${API_BASE}/api/contact/${id}`, {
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
            <p className="text-sm">Loading contact leads...</p>
          ) : contactLeads.length === 0 ? (
            <p className="text-sm">No contact lead found.</p>
          ) : (
            contactLeads.map(lead => (
              <div
                key={lead._id}
                className="border rounded-xl p-4 bg-surface shadow-sm flex justify-between items-start gap-4"
              >
                <div className="text-sm space-y-1">
                  <p className="font-semibold">{lead.name} — {lead.email}</p>
                  <p className="">
                    {lead.projectScope} · {lead.budgetRange} · {lead.designTheme} · {lead.timeline}
                  </p>
                  <p className="">{lead.message}</p>
                  <p className="text-xs">
                    {new Date(lead.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteContactLead(lead._id)}
                  className="text-xs font-semibold shrink-0"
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