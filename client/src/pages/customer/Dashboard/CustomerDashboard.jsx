import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const CustomerDashboard = () => {
  const [stats, setStats] = useState({
    activeProjects: 0,
    pendingQuotations: 0,
    upcomingAppointments: 0,
    totalPayments: 0
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`
      };
      
      const [projectsRes, quotationsRes, appointmentsRes, paymentsRes, profileRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/projects`, { headers }),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/quotations`, { headers }),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/appointments`, { headers }),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/payments`, { headers }),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/profile`, { headers })
      ]);

      const projectsData = await projectsRes.json();
      const quotationsData = await quotationsRes.json();
      const appointmentsData = await appointmentsRes.json();
      const paymentsData = await paymentsRes.json();
      const profileData = await profileRes.json();

      const projects = Array.isArray(projectsData) ? projectsData : [];
      const quotations = Array.isArray(quotationsData) ? quotationsData : [];
      const appointments = Array.isArray(appointmentsData) ? appointmentsData : [];
      const payments = Array.isArray(paymentsData) ? paymentsData : [];

      const activeProjects = projects.filter(p => ["pending", "in-progress", "assigned"].includes(p.status)).length;
      const pendingQuotations = quotations.filter(q => q.status === "approved").length;
      const upcomingAppointments = appointments.filter(a => ["pending", "confirmed"].includes(a.status)).length;
      const totalPayments = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

      setStats({
        activeProjects,
        pendingQuotations,
        upcomingAppointments,
        totalPayments
      });
      setRecentProjects(projects.slice(0, 5));
      setProfile(profileData);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: "Active Projects",
      value: stats.activeProjects,
      icon: "📁",
      color: "bg-surface  ",
      link: "/customer/projects"
    }, 
    {
      label: "Pending Quotations",
      value: stats.pendingQuotations,
      icon: "📋",
      color: "  ",
      link: "/customer/quotations"
    }, 
    {
      label: "Upcoming Appointments",
      value: stats.upcomingAppointments,
      icon: "📅",
      color: "bg-surface  ",
      link: "/customer/appointments"
    }, 
    {
      label: "Total Payments",
      value: `₹${stats.totalPayments.toLocaleString("en-IN")}`,
      icon: "💰",
      color: "  ",
      link: "/customer/payments"
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 p-4 rounded-2xl border ">
        {profile?.avatar ? (
          <img loading="lazy" decoding="async" src={profile.avatar} alt={profile.name} className="w-14 h-14 rounded-full object-cover border-2" />
        ) : (
          <div className="w-14 h-14 rounded-full bg-surface border-2 flex items-center justify-center text-xl">👤</div>
        )}
        <div>
          <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-0.5">Customer Workspace</div>
          <h1 className="text-2xl font-black uppercase tracking-wide">
            Welcome, {profile?.name || "Customer"}!
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider mt-0.5">
            {profile?.email} {profile?.city ? `· ${profile.city}` : ""}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <Link to={card.link} key={i} className="block group">
            <div className="bg-surface rounded-2xl p-5 border hover:-translate-y-0.5 transition-all duration-200">
              <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center text-base font-bold mb-4 border`}>
                {card.icon}
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest">{card.label}</p>
              <p className="text-2xl font-mono font-black mt-1 tracking-wide transition-colors">
                {card.value}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Projects Table Container */}
      <div className="bg-surface rounded-2xl p-6 border">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-lg font-black uppercase tracking-wide">Recent Projects</h2>
            <p className="text-[10px] font-bold uppercase tracking-wider">Active pipelines under execution</p>
          </div>
          <Link to="/customer/projects" className="text-xs font-black uppercase tracking-widest bg-surface px-3 py-1.5 rounded-lg border bg-surface transition-all">
            View All →
          </Link>
        </div>

        {recentProjects.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border">
            <p className="text-3xl mb-2">📂</p>
            <p className="text-xs uppercase font-black tracking-widest">No active projects linked.</p>
            <Link to="/customer/projects/create" className="bg-surface bg-surface text-xs font-black uppercase tracking-widest border px-4 py-2 rounded-xl mt-3 inline-block transition-all">
              Create one now
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="font-black uppercase tracking-widest border-b text-[10px]">
                  <th className="text-left pb-3 px-4">Project Name</th>
                  <th className="text-left pb-3 px-4">Assigned Designer</th>
                  <th className="text-left pb-3 px-4">System Status</th>
                  <th className="text-left pb-3 px-4">Design Output</th>
                  <th className="text-left pb-3 px-4">Timeline Log</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentProjects.map((project, i) => {
                  const currentDesigner = project.designer?.name || project.assignedDesigner?.name || "Not assigned";
                  
                  // 🔥 सुपर फ़िक्स: अगर डेटाबेस में स्टेटस 'approved' है या 'designLink' मौजूद है, तो उसे रेंडर करो
                  const hasDesignLinks = Array.isArray(project.designLinks) && project.designLinks.length > 0;
                  const isApproved = project.designLinkStatus === "approved" || 
                                     project.designLinkStatus === "APPROVED" || 
                                     (hasDesignLinks && project.status === "pending" && project.designLinkStatus !== "none");

                  return (
                    <tr key={i} className="bg-surface-soft transition-colors">
                      <td className="py-3.5 px-4 font-black uppercase tracking-wide">
                        {project.title || project.name || "Untitled Project"}
                      </td>
                      <td className="py-3.5 px-4 font-bold">
                        {currentDesigner}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border ${
                          project.status === "completed" || project.status === "converted"
                            ? "bg-surface  " 
                            : project.status === "in-progress" || project.status === "assigned"
                            ? "  " 
                            : "  "
                        }`}>
                          {project.status || "Pending"}
                        </span>
                      </td>
                      
                      {/* 🔥 फ़िक्स: डिज़ाइन आउटपुट चेकिंग ब्लॉक */}
                      <td className="py-3.5 px-4">
                        {isApproved && project.designLink ? (
                          <a 
                            href={project.designLink} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface-soft font-black text-[9px] uppercase tracking-widest rounded-md transition shadow-lg active:scale-95 transform duration-150"
                          >
                            ✨ View Design 🔗
                          </a>
                        ) : project.designLinkStatus === "pending_admin" ? (
                          <span className="font-bold tracking-wider uppercase text-[9px] border px-2 py-0.5 rounded">
                            Awaiting Review
                          </span>
                        ) : (
                          <span className="font-bold tracking-wider uppercase text-[9px]">
                            Under Process
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold">
                        {project.createdAt ? new Date(project.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        }) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Action Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "New Project",
            link: "/customer/projects/create",
            icon: "➕"
          }, 
          {
            label: "Book Appointment",
            link: "/customer/appointments",
            icon: "📅"
          }, 
          {
            label: "View Invoices",
            link: "/customer/invoices",
            icon: "🧾"
          }, 
          {
            label: "Chat with Designer",
            link: "/customer/chat",
            icon: "💬"
          }
        ].map((action, i) => (
          <Link to={action.link} key={i} className="block group">
            <div className="bg-surface border rounded-xl p-4 text-center bg-surface transition-all duration-200 hover:-translate-y-0.5">
              <p className="text-xl mb-1.5 group-hover:scale-110 transition-transform duration-200">{action.icon}</p>
              <p className="text-[10px] font-black uppercase tracking-widest transition-colors">{action.label}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CustomerDashboard;