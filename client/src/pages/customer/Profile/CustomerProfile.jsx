import { useState, useEffect, useRef } from "react";
import ImageUpload from "../../../components/common/ImageUpload";
const CustomerProfile = () => {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    profileImage: "",
    profileImageId: "",
    coverImage: "",
    coverImageId: ""
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [backupProfile, setBackupProfile] = useState({});
  const [uploadKey, setUploadKey] = useState(Date.now());
  const [coverUploadKey, setCoverUploadKey] = useState(Date.now() + 1);
  const profileRef = useRef(profile);
  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);
  useEffect(() => {
    fetchProfile();
  }, []);
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      setProfile(data);
      setBackupProfile(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(profile)
      });
      if (res.ok) {
        const saved = await res.json();
        setProfile(saved);
        setBackupProfile(saved);
        setMessage("Profile updated successfully! ✅");
        setEditing(false);
      } else {
        setMessage("Error updating profile ❌");
      }
    } catch {
      setMessage("Error updating profile ❌");
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };
  const handleCancel = () => {
    setProfile(backupProfile);
    setEditing(false);
  };
  const handleChange = e => setProfile({
    ...profile,
    [e.target.name]: e.target.value
  });
  const handleImageUpload = async ({
    url,
    public_id
  }, imageField, imageIdField, resetKey) => {
    const updated = {
      ...profileRef.current,
      [imageField]: url,
      [imageIdField]: public_id
    };
    profileRef.current = updated;
    setProfile(updated);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updated)
      });
      if (!res.ok) {
        setMessage("Image save failed ❌");
        return;
      }
      const saved = await res.json();
      profileRef.current = saved;
      setProfile(saved);
      setBackupProfile(saved);
      setMessage(imageField === "coverImage" ? "Cover photo updated! ✅" : "Profile photo updated! ✅");
      resetKey(Date.now());
    } catch (err) {
      console.error(err);
      setMessage("Image save failed ❌");
    } finally {
      setTimeout(() => setMessage(""), 3000);
    }
  };
  const handlePhotoUpload = data => handleImageUpload(data, "profileImage", "profileImageId", setUploadKey);
  const handleCoverUpload = data => handleImageUpload(data, "coverImage", "coverImageId", setCoverUploadKey);
  if (loading) return <div className="flex items-center justify-center min-h-screen bg-transparent">
      <div className="animate-spin rounded-full h-10 w-10 border-2"></div>
    </div>;
  return <div className="min-h-screen bg-transparent pb-12 pt-6">
      <div className="max-w-4xl mx-auto px-4 space-y-6">

        
        {message && <div className="fixed top-6 right-6 z-50 p-4 rounded-xl bg-card backdrop-blur-xl border text-xs font-bold tracking-wider shadow-[var(--)] animate-slide-in">
            {message}
          </div>}

        
        <div className="backdrop-blur-md rounded-2xl overflow-hidden border shadow-[var(--)] relative">
          
          
          <div className="h-44 bg-gradient-to-r relative border-b overflow-hidden">
            {profile.coverImage ? <img src={profile.coverImage} alt="cover" className="w-full h-full object-cover opacity-90 transition-opacity duration-300" /> : <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#8C6E42_1px,transparent_1px)] [background-size:16px_16px]"></div>}
          </div>

          
          {editing && <div className="px-6 py-4 border-b">
              <ImageUpload key={coverUploadKey} mode="single" fieldName="image" label="Cover Photo Update Module" previewUrl={profile.coverImage} onSuccess={handleCoverUpload} onError={err => setMessage(`Cover upload failed: ${err}`)} />
            </div>}

          
          <div className="px-6 pb-6 relative pt-16 sm:pt-0 sm:flex sm:items-end sm:justify-between sm:space-x-5">
            <div className="sm:flex sm:items-center sm:space-x-6">
              
              
              <div className="absolute -top-16 left-6 sm:static sm:transform-none">
                <div className="w-28 h-28 rounded-full bg-card backdrop-blur-xl border-4 overflow-hidden flex items-center justify-center text-4xl font-extrabold shadow-[var(--)] uppercase select-none transition-transform hover:scale-105">
                  {profile.profileImage ? <img src={profile.profileImage} alt="profile" className="w-full h-full object-cover" /> : profile.name ? profile.name[0] : "C"}
                </div>
              </div>

              
              <div className="mt-4 sm:mt-2 space-y-1">
                <h1 className="text-xl font-bold tracking-wide flex items-center gap-3">
                  {profile.name || "Customer Name"}
                  <span className="text-[10px] font-black uppercase tracking-widest bg-card px-2 py-0.5 rounded-md border">
                    Premium
                  </span>
                </h1>
                <p className="text-xs">{profile.email || "No email assigned"}</p>
              </div>
            </div>

            
            {!editing && <div className="mt-6 sm:mt-0 select-none">
                <button type="button" onClick={() => setEditing(true)} className="px-5 py-2">
                  Edit Profile
                </button>
              </div>}
          </div>

          
          {editing && <div className="mx-6 mb-6 p-4 rounded-xl border">
              <ImageUpload key={uploadKey} mode="single" fieldName="image" label="Profile Photo Update Module" previewUrl={profile.profileImage} onSuccess={handlePhotoUpload} onError={err => setMessage(`Upload failed: ${err}`)} />
            </div>}
        </div>

        
        <div className="backdrop-blur-md rounded-2xl p-6 border shadow-[var(--)] space-y-6">
          <div className="flex justify-between items-center border-b pb-4">
            <h3 className="text-xs font-bold uppercase tracking-widest">Personal Specifications</h3>
            {editing && <span className="text-[9px] font-black uppercase tracking-widest animate-pulse bg-card px-2.5 py-1 rounded-md border">
                Editing Mode Active
              </span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[{
            label: "Full Name",
            name: "name",
            type: "text",
            placeholder: "Sharad Dubey"
          }, {
            label: "Email Address",
            name: "email",
            type: "email",
            placeholder: "admin@company.com"
          }, {
            label: "Phone Number",
            name: "phone",
            type: "tel",
            placeholder: "+91 9876543210"
          }, {
            label: "City / Region",
            name: "city",
            type: "text",
            placeholder: "Mumbai"
          }].map(field => <div key={field.name} className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-widest pl-1">
                  {field.label}
                </label>
                <input type={field.type} name={field.name} placeholder={field.placeholder} value={profile[field.name] || ""} onChange={handleChange} disabled={!editing} className={`w-full px-4 py-3 rounded-xl text-xs border transition-all duration-200 outline-none font-medium ${editing ? "     shadow-inner" : "   cursor-not-allowed"}`} />
              </div>)}

            <div className="md:col-span-2 space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-widest pl-1">
                Permanent Address
              </label>
              <input type="text" name="address" placeholder="123 Main Street, Area Layout" value={profile.address || ""} onChange={handleChange} disabled={!editing} className={`w-full px-4 py-3 rounded-xl text-xs border transition-all duration-200 outline-none font-medium ${editing ? "     shadow-inner" : "   cursor-not-allowed"}`} />
            </div>
          </div>

          
          {editing && <div className="flex gap-3 pt-4 border-t justify-end select-none">
              <button type="button" onClick={handleCancel} className="px-5 py-2.5 bg-transparent border bg-card">
                Cancel
              </button>
              <button type="button" disabled={saving} onClick={handleSave} className="px-6 py-2.5 bg-card font-black bg-card">
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>}
        </div>

      </div>
    </div>;
};
export default CustomerProfile;
