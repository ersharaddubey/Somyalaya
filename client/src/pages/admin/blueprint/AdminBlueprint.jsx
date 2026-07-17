import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BlueprintHeader from './BlueprintHeader';
import BlueprintBody from './BlueprintBody';
import BlueprintForm from './BlueprintForm';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const emptyForm = {
  title: '',
  category: '',
  description: '',
  price: '',
  style: ''
};
const getImageUrl = imgPath => {
  if (!imgPath) return '';
  if (imgPath.startsWith('http')) return imgPath;
  return `${BASE_URL}${imgPath.startsWith('/') ? imgPath : `/${imgPath}`}`;
};
export default function AdminBlueprint() {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [currentImage, setCurrentImage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const fetchBlueprints = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/api/blueprints`);
      setDesigns(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Fetch error:', err);
      setDesigns([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchBlueprints();
  }, []);
  const handleAddNew = () => {
<<<<<<< HEAD
    if (showModal && !isEditing) {
      setShowModal(false);
      return;
    }
=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
    setFormData(emptyForm);
    setImageFile(null);
    setImagePreview('');
    setCurrentImage('');
    setIsEditing(false);
    setEditId(null);
    setShowModal(true);
  };
  const handleEdit = item => {
    setFormData({
      title: item.title || '',
      category: item.category || '',
      description: item.description || '',
      price: item.price || '',
      style: item.style || ''
    });
    setImageFile(null);
    setImagePreview('');
    setCurrentImage(item.image ? getImageUrl(item.image) : '');
    setIsEditing(true);
    setEditId(item._id);
    setShowModal(true);
  };
  const handleImageChange = e => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };
  const handleChange = e => setFormData(prev => ({
    ...prev,
    [e.target.name]: e.target.value
  }));
  const handleSubmit = async () => {
    if (!formData.title || !formData.category) {
      alert('Title aur Category required hai!');
      return;
    }
    setSaving(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => data.append(k, v));
      if (imageFile) data.append('image', imageFile);
      if (isEditing) {
        await axios.put(`${BASE_URL}/api/blueprints/${editId}`, data);
      } else {
        await axios.post(`${BASE_URL}/api/blueprints`, data);
      }
      setShowModal(false);
      fetchBlueprints();
    } catch (err) {
      console.error('Save error:', err);
      alert('❌ Save nahi hua, console check karo');
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async id => {
    if (!window.confirm('Ye blueprint delete karna chahte ho?')) return;
    try {
      await axios.delete(`${BASE_URL}/api/blueprints/${id}`);
      fetchBlueprints();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };
  return <div className="min-h-screen bg-babyblossom">
      <BlueprintHeader total={designs.length} onAddNew={handleAddNew} />
<<<<<<< HEAD
      <BlueprintForm showModal={showModal} isEditing={isEditing} formData={formData} imageFile={imageFile} imagePreview={imagePreview} currentImage={currentImage} saving={saving} onChange={handleChange} onImageChange={handleImageChange} onSubmit={handleSubmit} onClose={() => setShowModal(false)} />
      <BlueprintBody designs={designs} loading={loading} onAddNew={handleAddNew} onEdit={handleEdit} onDelete={handleDelete} />
=======
      <BlueprintBody designs={designs} loading={loading} onAddNew={handleAddNew} onEdit={handleEdit} onDelete={handleDelete} />
      <BlueprintForm showModal={showModal} isEditing={isEditing} formData={formData} imageFile={imageFile} imagePreview={imagePreview} currentImage={currentImage} saving={saving} onChange={handleChange} onImageChange={handleImageChange} onSubmit={handleSubmit} onClose={() => setShowModal(false)} />
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
    </div>;
}
