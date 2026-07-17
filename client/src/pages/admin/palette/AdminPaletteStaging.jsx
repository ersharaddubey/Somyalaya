import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PaletteHeader from './PaletteHeader';
import PaletteBody from './PaletteBody';
import PaletteForm, { PaletteLeftContentForm } from './PaletteForm';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const API = {
  getAll: () => axios.get(`${BASE_URL}/api/materials/staging`),
  create: data => axios.post(`${BASE_URL}/api/materials/staging`, data),
  update: (id, data) => axios.patch(`${BASE_URL}/api/materials/staging/${id}`, data),
  delete: id => axios.delete(`${BASE_URL}/api/materials/staging/${id}`),
  getLeftContent: key => axios.get(`${BASE_URL}/api/category-content/${key}`),
  upsertLeftContent: data => axios.post(`${BASE_URL}/api/category-content/upsert`, data)
};
const AdminPaletteStaging = () => {
  const [materials, setMaterials] = useState([]);
  const [filteredMaterials, setFilteredMaterials] = useState([]);
  const [activeSubCategory, setActiveSubCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [leftContent, setLeftContent] = useState({
    atelier: 'STUDIO ATELIER',
    title1: 'BESPOKE',
    title2: 'OBJECTS.',
    desc: ''
  });
  const [showLeftForm, setShowLeftForm] = useState(false);
  const [leftForm, setLeftForm] = useState({
    categoryKey: '',
    atelier: '',
    title1: '',
    title2: '',
    desc: ''
  });
  const [isLeftSubmitting, setIsLeftSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    subCategory: 'MODULAR KITCHEN',
    look: '',
    description: '',
    file: null,
    preview: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const res = await API.getAll();
      const data = Array.isArray(res.data) ? res.data : [];
      setMaterials(data);
      setFilteredMaterials(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const fetchLeftContent = async key => {
    try {
      const res = await API.getLeftContent(key);
      if (res.data?.success && res.data.data) setLeftContent(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };
  useEffect(() => {
    fetchMaterials();
  }, []);
  useEffect(() => {
    fetchLeftContent(activeSubCategory);
    setFilteredMaterials(activeSubCategory === 'ALL' ? materials : materials.filter(m => (m.subCategory || '').toUpperCase().trim() === activeSubCategory));
  }, [activeSubCategory, materials]);
  const openLeftEditor = () => {
    setLeftForm({
      categoryKey: activeSubCategory,
      atelier: leftContent.atelier || '',
      title1: leftContent.title1 || '',
      title2: leftContent.title2 || '',
      desc: leftContent.desc || ''
    });
    setShowLeftForm(true);
  };
  const handleLeftSubmit = async e => {
    e.preventDefault();
    setIsLeftSubmitting(true);
    try {
      const res = await API.upsertLeftContent(leftForm);
      if (res.data?.success) {
        setLeftContent(res.data.data);
        setShowLeftForm(false);
      }
    } catch {
      alert('❌ Failed to update block');
    } finally {
      setIsLeftSubmitting(false);
    }
  };
  const openAddNew = () => {
<<<<<<< HEAD
    if (showForm && !isEditing) {
      setShowForm(false);
      return;
    }
=======
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
    setForm({
      title: '',
      subCategory: 'MODULAR KITCHEN',
      look: '',
      description: '',
      file: null,
      preview: ''
    });
    setIsEditing(false);
    setEditingId(null);
    setShowForm(true);
  };
  const openEdit = (e, item) => {
    e.stopPropagation();
    setIsEditing(true);
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      subCategory: (item.subCategory || 'MODULAR KITCHEN').toUpperCase().trim(),
      look: item.look || '',
      description: item.description || '',
      file: null,
      preview: item.image ? `${BASE_URL}${item.image.startsWith('/') ? item.image : '/' + item.image}` : ''
    });
    setShowForm(true);
  };
  const handleFileChange = e => {
    const file = e.target.files[0];
    if (file) setForm(prev => ({
      ...prev,
      file,
      preview: URL.createObjectURL(file)
    }));
  };
  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title.trim()) return alert('Title is required!');
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('subCategory', form.subCategory);
      fd.append('look', form.look.trim());
      fd.append('description', form.description.trim());
      if (form.file) fd.append('image', form.file);
      if (isEditing) await API.update(editingId, fd);else await API.create(fd);
      setShowForm(false);
      fetchMaterials();
    } catch (err) {
      console.error(err);
      alert('❌ Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this material?')) return;
    try {
      await API.delete(id);
      fetchMaterials();
    } catch (err) {
      console.error(err);
    }
  };
  return <div className="min-h-screen bg-babyblossom p-6">
      <PaletteHeader activeSubCategory={activeSubCategory} leftContent={leftContent} totalItems={filteredMaterials.length} onAddNew={openAddNew} onEditLeftContent={openLeftEditor} />
<<<<<<< HEAD
      <PaletteForm showForm={showForm} isEditing={isEditing} form={form} setForm={setForm} isSubmitting={isSubmitting} onFileChange={handleFileChange} onSubmit={handleSubmit} onClose={() => setShowForm(false)} />
      <PaletteBody filteredMaterials={filteredMaterials} loading={loading} activeSubCategory={activeSubCategory} setActiveSubCategory={setActiveSubCategory} onEdit={openEdit} onDelete={handleDelete} />
      <PaletteLeftContentForm showLeftForm={showLeftForm} leftForm={leftForm} setLeftForm={setLeftForm} isLeftSubmitting={isLeftSubmitting} onSubmit={handleLeftSubmit} onClose={() => setShowLeftForm(false)} />
=======
      <PaletteBody filteredMaterials={filteredMaterials} loading={loading} activeSubCategory={activeSubCategory} setActiveSubCategory={setActiveSubCategory} onEdit={openEdit} onDelete={handleDelete} />
      <PaletteLeftContentForm showLeftForm={showLeftForm} leftForm={leftForm} setLeftForm={setLeftForm} isLeftSubmitting={isLeftSubmitting} onSubmit={handleLeftSubmit} onClose={() => setShowLeftForm(false)} />
      <PaletteForm showForm={showForm} isEditing={isEditing} form={form} setForm={setForm} isSubmitting={isSubmitting} onFileChange={handleFileChange} onSubmit={handleSubmit} onClose={() => setShowForm(false)} />
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
    </div>;
};
export default AdminPaletteStaging;
