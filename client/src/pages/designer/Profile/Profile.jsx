import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../../redux/authSlice';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';
export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    name: '',
    headline: '',
    country: 'India',
    state: '',
    city: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    specialization: '',
    signatureStyle: '',
    serviceMode: '',
    budgetBracket: '',
    softwareTools: '',
    bio: '',
    education: '',
    languages: '',
    awards: '',
    avatar: '',
    socials: {}
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [customPlatform, setCustomPlatform] = useState('');
  const [customLink, setCustomLink] = useState('');
  const snapshot = useRef(null);
  const token = localStorage.getItem('token');
  const mergeProfile = (prev, incoming) => ({
    ...prev,
    ...incoming,
    country: 'India',
    signatureStyle: incoming.signatureStyle ?? prev.signatureStyle ?? '',
    specialization: incoming.specialization ?? prev.specialization ?? '',
    socials: incoming.socials ?? prev.socials ?? {}
  });
  useEffect(() => {
    fetch(`${BASE}/api/designer/profile`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).then(r => {
      if (!r.ok) throw new Error('Failed');
      return r.json();
    }).then(d => setProfile(prev => mergeProfile(prev, d))).catch(err => console.error(err)).finally(() => setLoading(false));
  }, [token]);
  const handleImageChange = e => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProfile(prev => ({
        ...prev,
        avatar: reader.result
      }));
      reader.readAsDataURL(file);
    }
  };
  const handleAddSocialLink = () => {
    if (!customPlatform.trim() || !customLink.trim()) return;
    setProfile(prev => ({
      ...prev,
      socials: {
        ...prev.socials,
        [customPlatform.trim()]: customLink.trim()
      }
    }));
    setCustomPlatform('');
    setCustomLink('');
  };
  const handleRemoveSocialLink = platformKey => {
    const updated = {
      ...profile.socials
    };
    delete updated[platformKey];
    setProfile(prev => ({
      ...prev,
      socials: updated
    }));
  };
  const startEditing = () => {
    snapshot.current = JSON.stringify(profile);
    setEditing(true);
  };
  const cancelEditing = () => {
    if (snapshot.current) setProfile(JSON.parse(snapshot.current));
    setEditing(false);
  };
  const handleDeleteProfile = async () => {
    if (!window.confirm('Are you sure? This will permanently delete your profile and archive approved FAQs.')) return;
    setSaving(true);
    setMsg('');
    setErrorMsg('');
    try {
      const res = await fetch(`${BASE}/api/designer/profile`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      dispatch(logout());
      navigate('/login', {
        replace: true
      });
    } catch (err) {
      console.error('[Profile] Delete failed:', err);
      setErrorMsg('Failed to delete profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    setErrorMsg('');
    console.log('[Profile] Saving →', {
      signatureStyle: profile.signatureStyle,
      specialization: profile.specialization
    });
    try {
      const res = await fetch(`${BASE}/api/designer/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profile)
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const updatedData = await res.json();
      console.log('[Profile] Server returned →', {
        signatureStyle: updatedData.signatureStyle,
        specialization: updatedData.specialization
      });
      setProfile(prev => mergeProfile(prev, updatedData));
      setMsg('Profile updated successfully! ✅');
      setEditing(false);
      snapshot.current = null;
    } catch (err) {
      console.error('[Profile] Save failed:', err);
      setErrorMsg('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
      setTimeout(() => {
        setMsg('');
        setErrorMsg('');
      }, 4000);
    }
  };
  const inputCls = (extra = '') => `w-full px-5 py-3 rounded-2xl border text-sm transition-colors outline-none
     ${editing ? 'border-onionwhite focus:border-obsidianplum bg-babyblossom' : 'bg-babyblossom border-onionwhite text-greycarmine'} ${extra}`;
  const Field = ({
    label,
    children,
    span2 = false
  }) => <div className={span2 ? 'md:col-span-2' : ''}>
      <label className="text-xs font-semibold text-greycarmine block mb-1.5 tracking-wide">
        {label}
      </label>
      {children}
    </div>;
  if (loading) return <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-obsidianplum" />
      </div>;
  return <div className="max-w-6xl mx-auto pb-20 px-4">
      
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-obsidianplum">My Professional Profile</h2>
          <p className="text-sm text-greycarmine mt-0.5">Update your personal interior design profile</p>
        </div>
        <div className="flex gap-3">
          {!editing && <button onClick={startEditing} className="bg-obsidianplum text-babyblossom px-6 py-3 rounded-2xl text-sm font-semibold hover:bg-greycarmine transition-colors">
            Edit Profile
          </button>}
          {!editing && <button type="button" onClick={handleDeleteProfile} className="bg-red-500 text-white px-6 py-3 rounded-2xl text-sm font-semibold hover:bg-red-600 transition-colors">
            Delete Profile
          </button>}
        </div>
      </div>

      
      {msg && <div className="mb-6 p-4 bg-creamypeach/20 text-obsidianplum rounded-2xl border border-creamypeach/40">{msg}</div>}
      {errorMsg && <div className="mb-6 p-4 bg-greycarmine/10 text-greycarmine rounded-2xl border border-greycarmine/30">{errorMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        
        <div className="space-y-6">
          <div className="bg-babyblossom rounded-3xl p-8 border border-onionwhite shadow-sm text-center">

            
            <div className="relative w-32 h-32 mx-auto mb-6 group">
              {profile.avatar ? <img src={profile.avatar} alt="Profile" className="w-32 h-32 rounded-2xl object-cover shadow-lg ring-4 ring-white" /> : <div className="w-32 h-32 rounded-2xl bg-obsidianplum flex items-center justify-center text-babyblossom text-5xl font-bold">
                  {profile.name?.[0]?.toUpperCase() || 'ID'}
                </div>}
              {editing && <label className="absolute inset-0 bg-obsidianplum/60 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer text-xs font-medium text-babyblossom transition-opacity">
                  Change Photo
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>}
            </div>

            <h2 className="text-2xl font-bold text-obsidianplum">{profile.name || 'Your Name'}</h2>
            <p className="text-base text-greycarmine mt-1">{profile.headline || 'Interior Designer'}</p>

            {(profile.city || profile.state) && <p className="text-sm text-greycarmine/70 mt-1">
                {[profile.city, profile.state, profile.country].filter(Boolean).join(', ')}
              </p>}

            
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {profile.signatureStyle && <span className="text-xs bg-onionwhite text-greycarmine px-3 py-1 rounded-full font-medium">
                  {profile.signatureStyle}
                </span>}
              {profile.specialization && <span className="text-xs bg-obsidianplum text-babyblossom px-3 py-1 rounded-full font-medium">
                  {profile.specialization}
                </span>}
            </div>

            {profile.bio && <p className="mt-6 text-sm text-greycarmine italic leading-relaxed border-t border-onionwhite pt-6">
                "{profile.bio}"
              </p>}
          </div>
        </div>

        
        <div className="lg:col-span-2 bg-babyblossom rounded-3xl p-8 border border-onionwhite shadow-sm">
          <div className="space-y-10">

            
            <section>
              <h4 className="uppercase text-xs font-bold tracking-widest text-greycarmine mb-5">
                1. Personal Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Full Name">
                  <input type="text" value={profile.name} disabled={!editing} onChange={e => setProfile({
                  ...profile,
                  name: e.target.value
                })} className={inputCls()} />
                </Field>

                <Field label="Professional Headline">
                  <input type="text" value={profile.headline} disabled={!editing} placeholder="e.g. Interior Designer | Luxury Residential Specialist" onChange={e => setProfile({
                  ...profile,
                  headline: e.target.value
                })} className={inputCls()} />
                </Field>

                <Field label="Country">
                  <input type="text" value="India" disabled className="w-full px-5 py-3 rounded-2xl border text-sm bg-onionwhite/50 text-greycarmine/70 border-onionwhite cursor-not-allowed" />
                </Field>

                <Field label="State">
                  <input type="text" value={profile.state} disabled={!editing} placeholder="e.g. Maharashtra" onChange={e => setProfile({
                  ...profile,
                  state: e.target.value
                })} className={inputCls()} />
                </Field>

                <Field label="City">
                  <input type="text" value={profile.city} disabled={!editing} placeholder="e.g. Mumbai" onChange={e => setProfile({
                  ...profile,
                  city: e.target.value
                })} className={inputCls()} />
                </Field>

                <Field label="Phone">
                  <input type="tel" value={profile.phone} disabled={!editing} onChange={e => setProfile({
                  ...profile,
                  phone: e.target.value
                })} className={inputCls()} />
                </Field>

                <Field label="Email Address" span2>
                  <input type="email" value={profile.email} disabled={!editing} onChange={e => setProfile({
                  ...profile,
                  email: e.target.value
                })} className={inputCls()} />
                </Field>
              </div>
            </section>

            
            <section>
              <h4 className="uppercase text-xs font-bold tracking-widest text-greycarmine mb-5">
                2. Professional Summary
              </h4>
              <Field label="About Me / Design Philosophy">
                <textarea rows={4} value={profile.bio} disabled={!editing} placeholder="Write a short professional bio about your design journey, philosophy, and expertise..." onChange={e => setProfile({
                ...profile,
                bio: e.target.value
              })} className={inputCls('resize-y')} />
              </Field>
            </section>

            
            <section>
              <h4 className="uppercase text-xs font-bold tracking-widest text-greycarmine mb-5">
                3. Design Preferences
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                
                <Field label="Signature Design Style">
                  <select value={profile.signatureStyle} disabled={!editing} onChange={e => setProfile(prev => ({
                  ...prev,
                  signatureStyle: e.target.value
                }))} className={inputCls()}>
                    <option value="">Select Style</option>
                    <option value="Minimalist Modern">Minimalist Modern</option>
                    <option value="Contemporary Luxury">Contemporary Luxury</option>
                    <option value="Scandinavian Japandi">Scandinavian &amp; Japandi</option>
                    <option value="Industrial Chic">Industrial Chic</option>
                    <option value="Bohemian Eclectic">Bohemian &amp; Eclectic</option>
                  </select>
                  
                  {!editing && profile.signatureStyle && <p className="text-xs text-greycarmine/70 mt-1 ml-1">
                      Saved: {profile.signatureStyle}
                    </p>}
                </Field>

                
                <Field label="Specialization">
                  <select value={profile.specialization} disabled={!editing} onChange={e => setProfile(prev => ({
                  ...prev,
                  specialization: e.target.value
                }))} className={inputCls()}>
                    <option value="">Select Specialization</option>
                    <option value="Luxury Residential">Luxury Residential</option>
                    <option value="High-end Villas">High-end Villas</option>
                    <option value="Commercial Offices">Commercial &amp; Corporate</option>
                    <option value="Hospitality">Hospitality &amp; Restaurants</option>
                  </select>
                  {!editing && profile.specialization && <p className="text-xs text-greycarmine/70 mt-1 ml-1">
                      Saved: {profile.specialization}
                    </p>}
                </Field>
              </div>
            </section>

            
            <section>
              <h4 className="uppercase text-xs font-bold tracking-widest text-greycarmine mb-5">
                4. Digital Portfolio Links
              </h4>

              {editing && <div className="flex flex-col md:flex-row gap-3 mb-6 items-end">
                  <div className="flex-1 w-full">
                    <label className="text-xs font-semibold text-greycarmine block mb-1">Platform Name</label>
                    <input type="text" placeholder="e.g. Behance, Instagram" value={customPlatform} onChange={e => setCustomPlatform(e.target.value)} className="w-full px-4 py-3 rounded-2xl border text-sm border-onionwhite focus:border-obsidianplum outline-none" />
                  </div>
                  <div className="flex-[2] w-full">
                    <label className="text-xs font-semibold text-greycarmine block mb-1">Portfolio Link / URL</label>
                    <input type="url" placeholder="https://..." value={customLink} onChange={e => setCustomLink(e.target.value)} className="w-full px-4 py-3 rounded-2xl border text-sm border-onionwhite focus:border-obsidianplum outline-none" />
                  </div>
                  <button type="button" onClick={handleAddSocialLink} className="bg-obsidianplum text-babyblossom px-6 py-3 h-[46px] rounded-2xl text-sm font-medium hover:bg-greycarmine transition-colors w-full md:w-auto">
                    Add Link
                  </button>
                </div>}

              <div className="space-y-4">
                {Object.keys(profile.socials).length === 0 ? <p className="text-sm text-greycarmine/70 italic">No links added yet.</p> : Object.keys(profile.socials).map(key => <div key={key} className="flex gap-3 items-end">
                      <div className="flex-1">
                        <label className="text-xs font-semibold text-greycarmine block mb-1">{key}</label>
                        <input type="url" value={profile.socials[key]} disabled={!editing} onChange={e => setProfile({
                    ...profile,
                    socials: {
                      ...profile.socials,
                      [key]: e.target.value
                    }
                  })} className={inputCls()} />
                      </div>
                      {editing && <button type="button" onClick={() => handleRemoveSocialLink(key)} className="text-greycarmine hover:text-obsidianplum pb-3 transition-colors text-lg leading-none">
                          ✕
                        </button>}
                    </div>)}
              </div>
            </section>

            
            {editing && <div className="flex gap-4 pt-8 border-t border-onionwhite">
                <button onClick={handleSave} disabled={saving} className="flex-1 bg-obsidianplum text-babyblossom py-4 rounded-2xl font-semibold hover:bg-greycarmine transition-colors disabled:opacity-60">
                  {saving ? 'Saving…' : 'Save Profile'}
                </button>
                <button onClick={cancelEditing} className="flex-1 bg-onionwhite text-greycarmine py-4 rounded-2xl font-medium hover:bg-onionwhite/70 transition-colors">
                  Cancel
                </button>
              </div>}

          </div>
        </div>
      </div>
    </div>;
}
