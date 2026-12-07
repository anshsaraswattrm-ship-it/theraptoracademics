import React, { useState, useEffect, useMemo } from 'react';
import {
  FaLock,
  FaSignOutAlt,
  FaSyncAlt,
  FaSearch,
  FaDownload,
  FaTrash,
  FaEye,
  FaTimes,
  FaPhoneAlt,
  FaWhatsapp,
  FaUserGraduate,
  FaComments,
  FaUniversity,
  FaEnvelopeOpenText
} from 'react-icons/fa';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://theraptoracademics.onrender.com').replace(/\/$/, '');

const TABS = [
  { key: 'counsellings', label: 'Free Counselling Forms', icon: FaUserGraduate },
  { key: 'chatleads', label: 'Raptor Chat Leads', icon: FaComments },
  { key: 'institutionapplications', label: 'Institution Applications', icon: FaUniversity },
  { key: 'contacts', label: 'Contact Us Queries', icon: FaEnvelopeOpenText }
];

const LABEL_MAP = {
  visa: 'Visa Type',
  intake: 'Preferred Intake',
  firstName: 'First Name',
  lastName: 'Last Name',
  name: 'Full Name',
  mobile: 'Mobile No',
  contactNo: 'Contact / WhatsApp',
  email: 'Email',
  emailId: 'Email ID',
  dob: 'Date of Birth',
  gender: 'Gender',
  address: 'Address / City',
  country: 'Country',
  countryPreferred: 'Country Preferred',
  course: 'Course',
  coursePreferred: 'Course Preferred',
  institute: 'Institution',
  program: 'Program',
  branch: 'Counselling Mode',
  workExperience: 'Work Experience',
  educationBudget: 'Education Budget',
  education: 'Education Details',
  ielts: 'Language / IELTS Score',
  optInScholarshipNews: 'Scholarship Updates',
  createdAt: 'Submitted On',
  updatedAt: 'Updated On'
};

const EDUCATION_LEVELS = [
  { k: 'tenth', title: '10th Standard' },
  { k: 'twelfth', title: '12th / Higher Secondary' },
  { k: 'graduation', title: 'Graduation / Diploma' },
  { k: 'other', title: 'Other / Post-Grad' }
];

const AdminDashboard = () => {
  const [token, setToken] = useState(() => sessionStorage.getItem('tra_admin_token') || '');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('counsellings');
  const [leadsData, setLeadsData] = useState({
    chatleads: [],
    contacts: [],
    counsellings: [],
    institutionapplications: []
  });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    document.title = 'Admin Dashboard | The Raptor Academics';
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');
  }, []);

  const fetchAllLeads = async (authToken = token) => {
    if (!authToken) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/leads`, {
        headers: { 'x-admin-key': authToken }
      });
      if (res.status === 401) {
        sessionStorage.removeItem('tra_admin_token');
        setToken('');
        return;
      }
      const json = await res.json();
      if (json.success && json.data) {
        setLeadsData(json.data);
      }
    } catch (err) {
      console.error('Failed to load admin leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAllLeads(token);
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setLoginError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput })
      });
      const json = await res.json();
      if (json.success && json.token) {
        sessionStorage.setItem('tra_admin_token', json.token);
        setToken(json.token);
        setPasswordInput('');
      } else {
        setLoginError(json.message || 'Invalid password');
      }
    } catch (err) {
      setLoginError('Server connection error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('tra_admin_token');
    setToken('');
  };

  const handleDelete = async (collection, id) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/leads/${collection}/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-key': token }
      });
      const json = await res.json();
      if (json.success) {
        setLeadsData((prev) => ({
          ...prev,
          [collection]: prev[collection].filter((item) => item._id !== id)
        }));
        if (selectedRecord?._id === id) setSelectedRecord(null);
      }
    } catch (err) {
      alert('Failed to delete entry');
    }
  };

  const formatDate = (item) => {
    const raw = item.createdAt || item.submittedAt || item.date;
    if (!raw) {
      if (item._id && item._id.length >= 8) {
        const ts = parseInt(item._id.substring(0, 8), 16) * 1000;
        return new Date(ts).toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      }
      return '—';
    }
    return new Date(raw).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSummaryFields = (item, tab) => {
    if (tab === 'counsellings') {
      return {
        name: `${item.firstName || ''} ${item.lastName || ''}`.trim() || 'N/A',
        phone: item.contactNo || '—',
        email: item.emailId || '—',
        course: item.coursePreferred || '—',
        extra: `Intake: ${item.intake || '2027'} | Budget: ${item.educationBudget || '—'}`
      };
    }
    if (tab === 'institutionapplications') {
      return {
        name: `${item.firstName || ''} ${item.lastName || ''}`.trim() || 'N/A',
        phone: item.mobile || '—',
        email: item.email || '—',
        course: item.program || '—',
        extra: (item.institute || '').split('–')[0].trim()
      };
    }
    if (tab === 'chatleads') {
      return {
        name: item.name || item.studentName || 'Chat Visitor',
        phone: item.phone || item.mobile || item.contactNo || '—',
        email: item.email || '—',
        course: item.course || item.interest || item.stream || '—',
        extra: item.message || item.query || item.intake || 'Chatbot Lead'
      };
    }
    return {
      name: item.name || `${item.firstName || ''} ${item.lastName || ''}`.trim() || 'N/A',
      phone: item.phone || item.mobile || '—',
      email: item.email || '—',
      course: item.subject || item.course || 'General Enquiry',
      extra: item.message || '—'
    };
  };

  const currentList = useMemo(() => {
    const list = leadsData[activeTab] || [];
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter((item) => JSON.stringify(item).toLowerCase().includes(q));
  }, [leadsData, activeTab, searchQuery]);

  const exportCsv = () => {
    if (currentList.length === 0) return;
    const flatRows = currentList.map((row) => {
      const { _id, __v, ...rest } = row;
      const out = { id: _id, submittedOn: formatDate(row) };
      Object.entries(rest).forEach(([k, v]) => {
        out[k] = typeof v === 'object' && v !== null ? JSON.stringify(v) : v;
      });
      return out;
    });

    const headers = Array.from(new Set(flatRows.flatMap((r) => Object.keys(r))));
    const csvLines = [
      headers.join(','),
      ...flatRows.map((r) =>
        headers
          .map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
    ];

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `raptor_${activeTab}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#0b1930] flex items-center justify-center p-4 font-sans">
        <form
          onSubmit={handleLogin}
          className="bg-white w-full max-w-md rounded-3xl p-8 shadow-2xl space-y-6"
        >
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <FaLock size={22} />
            </div>
            <h1 className="text-2xl font-black text-[#0f2547]">
              The Raptor Academics
            </h1>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Admissions &amp; Leads Admin Panel
            </p>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
              Admin Password
            </label>
            <input
              type="password"
              required
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter admin access key"
              className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#0f2547] focus:outline-none text-sm font-semibold"
            />
          </div>

          {loginError && (
            <p className="text-xs font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-red-600 hover:bg-[#0f2547] text-white font-extrabold text-xs uppercase tracking-wider py-4 rounded-xl shadow-lg transition-colors cursor-pointer"
          >
            {authLoading ? 'Verifying...' : 'Unlock Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] font-sans">
      <header className="bg-[#0b1930] text-white px-4 md:px-10 py-5 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-red-400 block">
              Jaipur Admissions Control Room
            </span>
            <h1 className="text-xl md:text-2xl font-black">
              The Raptor Academics — Leads Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fetchAllLeads()}
              disabled={loading}
              className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <FaSyncAlt className={loading ? 'animate-spin' : ''} size={12} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <FaSignOutAlt size={12} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-10 py-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TABS.map(({ key, label, icon: Icon }) => {
            const count = (leadsData[key] || []).length;
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`text-left p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  isActive
                    ? 'bg-[#0f2547] text-white border-[#0f2547] shadow-lg'
                    : 'bg-white text-[#0f2547] border-slate-200 hover:border-red-300'
                }`}
              >
                <div>
                  <p className={`text-xs font-bold ${isActive ? 'text-blue-200' : 'text-slate-500'}`}>
                    {label}
                  </p>
                  <p className="text-3xl font-black mt-1">{count}</p>
                </div>
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                    isActive ? 'bg-red-600 text-white' : 'bg-slate-100 text-[#0f2547]'
                  }`}
                >
                  <Icon size={18} />
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student name, mobile, email, course, or college..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:border-[#0f2547] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={exportCsv}
            disabled={currentList.length === 0}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold uppercase tracking-wider px-5 py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <FaDownload size={12} /> Export CSV ({currentList.length})
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm font-bold text-slate-500">
              Loading records from MongoDB...
            </div>
          ) : currentList.length === 0 ? (
            <div className="p-12 text-center text-sm font-bold text-slate-500">
              No leads found in this category.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="bg-slate-100 text-[#0f2547] text-[11px] uppercase tracking-wider border-b border-slate-200">
                    <th className="p-4 font-extrabold">Date</th>
                    <th className="p-4 font-extrabold">Student / Lead</th>
                    <th className="p-4 font-extrabold">Contact</th>
                    <th className="p-4 font-extrabold">Course / Subject</th>
                    <th className="p-4 font-extrabold">Details</th>
                    <th className="p-4 font-extrabold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentList.map((item) => {
                    const summary = getSummaryFields(item, activeTab);
                    const cleanPhone = String(summary.phone).replace(/[^\d]/g, '');
                    return (
                      <tr key={item._id} className="hover:bg-slate-50/80">
                        <td className="p-4 text-xs text-slate-500 whitespace-nowrap font-semibold">
                          {formatDate(item)}
                        </td>
                        <td className="p-4 font-extrabold text-[#0f2547]">
                          {summary.name}
                          <span className="block text-[11px] font-medium text-slate-500">
                            {summary.email}
                          </span>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <span className="font-bold text-slate-800 block">{summary.phone}</span>
                          {cleanPhone.length >= 10 && (
                            <div className="flex items-center gap-2 mt-1">
                              <a
                                href={`tel:+${cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`}`}
                                className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
                              >
                                <FaPhoneAlt size={9} /> Call
                              </a>
                              <a
                                href={`https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] font-bold text-emerald-600 hover:underline inline-flex items-center gap-1"
                              >
                                <FaWhatsapp size={11} /> WhatsApp
                              </a>
                            </div>
                          )}
                        </td>
                        <td className="p-4 font-bold text-red-600 max-w-[220px] truncate">
                          {summary.course}
                        </td>
                        <td className="p-4 text-xs text-slate-600 max-w-[240px] truncate">
                          {summary.extra}
                        </td>
                        <td className="p-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(item)}
                            className="px-3 py-1.5 rounded-lg bg-[#0f2547] hover:bg-blue-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <FaEye size={11} /> View
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(activeTab, item._id)}
                            className="p-2 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <FaTrash size={11} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {selectedRecord && (
        <div
          onClick={() => setSelectedRecord(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 max-h-[88vh] flex flex-col overflow-hidden"
          >
            <div className="bg-[#0f2547] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-black text-base">Complete Lead Profile</h3>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center cursor-pointer"
              >
                <FaTimes size={13} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs md:text-sm">
              {Object.entries(selectedRecord).map(([key, val]) => {
                if (key === '_id' || key === '__v') return null;

                const displayLabel =
                  LABEL_MAP[key] ||
                  key
                    .replace(/([A-Z])/g, ' $1')
                    .replace(/^./, (str) => str.toUpperCase());

                if (key === 'education' && typeof val === 'object' && val !== null) {
                  return (
                    <div
                      key={key}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
                    >
                      <span className="font-extrabold uppercase text-[11px] text-[#0f2547] block">
                        {displayLabel}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {EDUCATION_LEVELS.map(({ k, title }) => {
                          const edu = val[k] || {};
                          const hasAny =
                            edu.subjectStream ||
                            edu.score ||
                            edu.universityBoard ||
                            edu.startDate ||
                            edu.endDate;

                          return (
                            <div
                              key={k}
                              className="p-3 rounded-xl bg-white border border-slate-200/90 space-y-1"
                            >
                              <p className="font-extrabold text-[#0f2547] text-xs">{title}</p>
                              {hasAny ? (
                                <div className="text-[11px] text-slate-600 space-y-0.5">
                                  {edu.subjectStream && (
                                    <p>
                                      <strong>Stream:</strong> {edu.subjectStream}
                                    </p>
                                  )}
                                  {edu.score && (
                                    <p>
                                      <strong>Score:</strong> {edu.score}
                                    </p>
                                  )}
                                  {edu.universityBoard && (
                                    <p>
                                      <strong>Board/Uni:</strong> {edu.universityBoard}
                                    </p>
                                  )}
                                  {(edu.startDate || edu.endDate) && (
                                    <p>
                                      <strong>Period:</strong> {edu.startDate || '—'} to{' '}
                                      {edu.endDate || '—'}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <p className="text-[11px] text-slate-400">Not provided</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                if (key === 'ielts' && typeof val === 'object' && val !== null) {
                  const { _id: _ignoreId, ...scores } = val;
                  const entries = Object.entries(scores).filter(([, v]) => v);
                  return (
                    <div
                      key={key}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <span className="font-extrabold uppercase text-[11px] text-slate-500">
                        {displayLabel}
                      </span>
                      {entries.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {entries.map(([sKey, sVal]) => (
                            <span
                              key={sKey}
                              className="bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-xs font-bold text-[#0f2547] capitalize"
                            >
                              {sKey}: {sVal}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 font-semibold">Not provided</span>
                      )}
                    </div>
                  );
                }

                let formattedVal = '—';
                if (typeof val === 'boolean') {
                  formattedVal = val ? 'Yes' : 'No';
                } else if (key === 'createdAt' || key === 'updatedAt') {
                  formattedVal = formatDate(selectedRecord);
                } else if (typeof val === 'object' && val !== null) {
                  formattedVal =
                    Object.entries(val)
                      .filter(([k, v]) => k !== '_id' && v !== '' && v !== null && v !== undefined)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(' • ') || '—';
                } else if (val !== '' && val !== null && val !== undefined) {
                  formattedVal = String(val);
                }

                return (
                  <div
                    key={key}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:justify-between gap-1"
                  >
                    <span className="font-extrabold uppercase text-[11px] text-slate-500">
                      {displayLabel}
                    </span>
                    <span className="font-semibold text-[#0f2547] break-words sm:text-right">
                      {formattedVal}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;