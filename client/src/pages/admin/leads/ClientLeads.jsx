import React, { useState, useEffect } from 'react';
import LeadsHeader from './LeadsHeader';
import LeadsForm from './LeadsForm';
import LeadsBody from './LeadsBody';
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
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('lead-gen');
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
  useEffect(() => {
    fetchLeads();
  }, []);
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
