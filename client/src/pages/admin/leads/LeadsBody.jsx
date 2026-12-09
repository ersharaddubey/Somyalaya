import React from 'react';
import LeadGenQuotesTab from './LeadGenQuotesTab';
const formatDate = iso => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
const Skeleton = ({
  count = 3
}) => <div className="space-y-3">
    {Array.from({
    length: count
  }).map((_, i) => <div key={i} className="h-32 rounded-2xl bg-surface animate-pulse" />)}
  </div>;
const Empty = ({
  message
}) => <div className="py-24 text-center rounded-2xl border-2 border-dashed">
    <p className="font-bold text-sm uppercase tracking-widest italic">{message}</p>
  </div>;
const ConsultTab = ({
  bookConsultList,
  loadingC,
  onDelete
}) => <div className="rounded-[2.5rem] p-10 shadow-sm border">
    <div className="mb-6 flex items-center justify-between">
      <h2 className="text-xl font-bold">Book Consultation Requests</h2>
      <span className="text-[10px] font-bold uppercase tracking-widest">{bookConsultList.length} total</span>
    </div>
    {loadingC ? <Skeleton count={2} /> : bookConsultList.length > 0 ? <div className="grid gap-4">
        {bookConsultList.map(c => <div key={c._id} className="p-6 rounded-2xl border hover:shadow-sm transition-all">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-lg font-bold">{c.name}</h3>
                <p className="text-xs font-medium mt-1.5 flex flex-wrap gap-3">
                  {c.phone && <span>📞 +91 {c.phone}</span>}
                  {c.email && <span>✉️ {c.email}</span>}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 justify-end">
                {c.city && <span className="px-3 py-1 bg-surface text-[9px] font-bold uppercase tracking-wider rounded-lg border">📍 {c.city}</span>}
                {c.whatsapp && <span className="px-3 py-1 text-[9px] font-bold uppercase tracking-wider rounded-lg border">WhatsApp ✓</span>}
              </div>
            </div>
            <LeadFooter date={c.createdAt} source={c.source} onDelete={() => onDelete(c._id)} />
          </div>)}
      </div> : <Empty message="No consultation bookings yet" />}
  </div>;
const InfoBox = ({
  label,
  value
}) => <div className="rounded-xl border px-4 py-3">
    <p className="text-[9px] font-bold uppercase tracking-widest mb-1">{label}</p>
    <p className="text-sm font-semibold">{value}</p>
  </div>;
const LeadFooter = ({
  date,
  source,
  onDelete
}) => <div className="flex justify-between items-center text-[10px] font-bold uppercase border-t pt-3">
    <div className="flex items-center gap-4">
      {source && <span>Source: <span className="">{source}</span></span>}
      <span>📅 {formatDate(date)}</span>
    </div>
    <button onClick={onDelete} className="uppercase tracking-widest transition-colors font-bold">
      Delete ×
    </button>
  </div>;
const LeadsBody = ({
  activeTab,
  bookConsultList,
  loadingC,
  onDeleteConsultation,
  leadGenLeads,
  loadingLG,
  onDeleteLeadGen
}) => {
  if (activeTab === 'lead-gen') return <LeadGenQuotesTab leads={leadGenLeads} loading={loadingLG} onDelete={onDeleteLeadGen} />;
  if (activeTab === 'consult') return <ConsultTab bookConsultList={bookConsultList} loadingC={loadingC} onDelete={onDeleteConsultation} />;
  return null;
};
export default LeadsBody;
