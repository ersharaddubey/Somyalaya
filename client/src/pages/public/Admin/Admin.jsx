import React, { useState, useEffect, useCallback } from 'react';
import axios from '../../../api/axios';
import AdminLayout from '../../../layouts/AdminLayout';
import DashboardHome from '../../admin/dashboard/DashboardHome';
import CreateConcept from '../../admin/concept/CreateConcept';
import RepositoryList from '../../admin/repository/RepositoryList';
import ClientLeads from '../../admin/leads/ClientLeads';
import AdminSlider from '../../admin/slider/AdminSlider';
import AdminBlueprint from '../../admin/blueprint/AdminBlueprint';
import AdminPaletteStaging from "../../admin/palette/AdminPaletteStaging";
import { mediaUrl, optimizeImage } from '../../../utils/media';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const SLIDER_CATEGORIES = ['Living', 'Organisation', 'Materiality', 'Details'];
const Admin = () => {
  const [currentSection, setCurrentSection] = useState('home');
  const [category, setCategory] = useState('PaletteStaging');
  const [formData, setFormData] = useState({
    title: '',
    look: '',
    description: ''
  });
  const [file, setFile] = useState(null);
  const [currentImagePreview, setCurrentImagePreview] = useState('');
  const [items, setItems] = useState([]);
  const [sliderItems, setSliderItems] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const getImageUrl = imagePath => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return optimizeImage(imagePath);
    return mediaUrl(imagePath);
  };
  const fetchItems = useCallback(async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/blog/${category}`);
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setItems([]);
    }
  }, [category]);
  const fetchSliderItems = useCallback(async () => {
    try {
      const promises = SLIDER_CATEGORIES.map(cat => axios.get(`${BASE_URL}/api/blog/${cat}`).then(res => res.data).catch(() => []));
      const results = await Promise.all(promises);
      setSliderItems(results.flat().filter(Boolean));
    } catch (err) {
      console.error(err);
    }
  }, []);
  const fetchLeads = useCallback(async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/contact`);
      setInquiries(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  }, []);
  useEffect(() => {
    if (currentSection === 'manage') fetchItems();
    if (currentSection === 'slider') fetchSliderItems();
    if (currentSection === 'leads') fetchLeads();
  }, [currentSection, category, fetchItems, fetchSliderItems, fetchLeads]);
  const resetEditState = () => {
    setFormData({
      title: '',
      look: '',
      description: ''
    });
    setFile(null);
    setCurrentImagePreview('');
    setIsEditing(false);
    setEditId(null);
  };
  const handleAddNew = () => {
    resetEditState();
    setCurrentSection('create');
  };
  const handleEdit = item => {
    setIsEditing(true);
    setEditId(item._id);
    setFormData({
      title: item.title || '',
      look: item.look || '',
      description: item.description || ''
    });
    if (item.category) setCategory(item.category);
    setCurrentImagePreview(item.image ? getImageUrl(item.image) : '');
    setFile(null);
    setCurrentSection('create');
  };
  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('category', category);
      data.append('title', formData.title);
      data.append('look', formData.look);
      data.append('description', formData.description);
      if (file) data.append('image', file);
      if (isEditing) {
        await axios.patch(`${BASE_URL}/api/admin/blog/${editId}`, data);
      } else {
        await axios.post(`${BASE_URL}/api/admin/blog`, data);
      }
      alert("✅ Success!");
      resetEditState();
      setCurrentSection('manage');
    } catch (err) {
      console.error(err);
      alert("❌ Error!");
    }
  };
  const handleDelete = async id => {
    if (!window.confirm("Do you want to delete?")) return;
    try {
      await axios.delete(`${BASE_URL}/api/admin/blog/${id}`);
      alert("✅ Deleted");
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };
  const renderCoreSection = () => {
    switch (currentSection) {
      case 'create':
        return <CreateConcept formData={formData} setFormData={setFormData} category={category} setCategory={setCategory} file={file} setFile={setFile} currentImagePreview={currentImagePreview} isEditing={isEditing} handleSubmit={handleSubmit} showLookField={true} />;
      case 'manage':
        if (category === 'PaletteStaging') {
          return <AdminPaletteStaging />;
        }
        return <RepositoryList items={items} category={category} setCategory={setCategory} handleEdit={handleEdit} handleDelete={handleDelete} onAddNew={handleAddNew} />;
      case 'slider':
        return <AdminSlider items={sliderItems} setCurrentSection={setCurrentSection} setCategory={setCategory} handleEdit={handleEdit} handleDelete={handleDelete} refreshSlider={fetchSliderItems} />;
      case 'leads':
        return <ClientLeads inquiries={inquiries} handleDeleteLeads={handleDelete} />;
      case 'blueprint':
        return <AdminBlueprint />;
      default:
        return <DashboardHome setCurrentSection={setCurrentSection} />;
    }
  };
  return <AdminLayout currentSection={currentSection} setCurrentSection={setCurrentSection} resetEditState={resetEditState} category={category} setCategory={setCategory}>
      {renderCoreSection()}
    </AdminLayout>;
};
export default Admin;
