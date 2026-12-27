import React, { useState } from 'react';
import axios from '../../../api/axios';
import SliderHeader from './SliderHeader';
import SliderBody from './SliderBody';
import SliderForm from './SliderForm';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const DESIGN_CATEGORIES = ['Living', 'Organisation', 'Materiality', 'Details'];
const AdminSlider = ({
  items = [],
  handleEdit,
  handleDelete,
  refreshSlider
}) => {
  const [showForm, setShowForm] = useState(false);
  const [formCategory, setFormCategory] = useState('Living');
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formFile, setFormFile] = useState(null);
  const [formPreview, setFormPreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleFileChange = e => {
    const f = e.target.files[0];
    if (!f) return;
    setFormFile(f);
    setFormPreview(URL.createObjectURL(f));
  };
  const resetForm = () => {
    setFormTitle('');
    setFormType('');
    setFormDesc('');
    setFormFile(null);
    setFormPreview('');
    setFormCategory('Living');
    setShowForm(false);
  };
  const handleAddSubmit = async e => {
    e.preventDefault();
    if (!formTitle.trim()) return alert('Title is required!');
    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append('category', formCategory);
      data.append('title', formTitle);
      data.append('type', formType);
      data.append('description', formDesc);
      if (formFile) data.append('image', formFile);
      await axios.post(`${BASE_URL}/api/admin/blog`, data);
      alert('✅ Item Added Successfully!');
      resetForm();
      if (refreshSlider) await refreshSlider();
    } catch (err) {
      console.error(err);
      alert('❌ Add karne mein error aaya!');
    } finally {
      setIsSubmitting(false);
    }
  };
  const visibleItems = items.filter(i => DESIGN_CATEGORIES.includes(i.category));
  return <div className="space-y-6 max-w-6xl mx-auto px-4">
      <SliderHeader totalItems={visibleItems.length} showForm={showForm} onToggleForm={() => setShowForm(prev => !prev)} />
      <SliderForm showForm={showForm} formCategory={formCategory} setFormCategory={setFormCategory} formTitle={formTitle} setFormTitle={setFormTitle} formType={formType} setFormType={setFormType} formDesc={formDesc} setFormDesc={setFormDesc} formPreview={formPreview} onFileChange={handleFileChange} isSubmitting={isSubmitting} onSubmit={handleAddSubmit} onReset={resetForm} />
      <SliderBody items={items} onEdit={handleEdit} onDelete={handleDelete} onRefresh={refreshSlider} />
    </div>;
};
export default AdminSlider;
