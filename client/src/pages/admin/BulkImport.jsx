import React, { useState, useCallback } from 'react';
import axios from 'axios';

const BulkImport = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '', details: null });
  const [isDragActive, setIsDragActive] = useState(false);

  // Drag handlers to track overlay UI updates safely
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  }, []);

  // Drop validation logic pipeline
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      
      if (droppedFile.name.toLowerCase().endsWith('.csv') || droppedFile.type === 'text/csv') {
        setFile(droppedFile);
        setMessage({ type: '', text: '', details: null });
      } else {
        setMessage({ type: 'error', text: 'Bhai, sirf CSV file hi allowed hai!', details: null });
      }
    }
  }, []);

  // Standard file selector handler with safety string mapping
  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.name.toLowerCase().endsWith('.csv') || selectedFile.type === 'text/csv') {
        setFile(selectedFile);
        setMessage({ type: '', text: '', details: null });
      } else {
        setMessage({ type: 'error', text: 'Bhai, sirf CSV file hi allowed hai!', details: null });
      }
    }
  };

  // Upload async connection block
  const handleUpload = async () => {
    if (!file) {
      setMessage({ type: 'error', text: 'Pehle file toh select karo bhai!', details: null });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setLoading(true);
    setMessage({ type: '', text: '', details: null });

    try {
      const response = await axios.post('http://localhost:5001/api/products/bulk-import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000 // ⏳ 2 Minutes timeout safely given for handling 500+ DB entries
      });

      if (response.data.success) {
        setMessage({ 
          type: 'success', 
          text: response.data.message || 'Bhai, products kamyabi se import ho gaye!',
          details: null 
        });
        setFile(null); 
      }
    } catch (error) {
      console.error("Bulk upload UI catch error:", error);
      
      // Capturing structural DB validation message arrays from our express backend updates
      const backendErrorMsg = error.response?.data?.message || 'Kuch gadbad ho gayi bulk import me.';
      const backendErrorDetails = error.response?.data?.details || null;

      setMessage({
        type: 'error',
        text: backendErrorMsg,
        details: backendErrorDetails
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-slate-900 text-white rounded-xl shadow-md border border-slate-800">
      <h2 className="text-2xl font-bold mb-4 text-center text-emerald-400">Bulk Import Carpets</h2>
      <p className="text-sm text-slate-400 mb-6 text-center">
        Apni generated 500 carpets ki CSV file yahan drop karo ya select karo.
      </p>

      {/* Drag and Drop Container Zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative p-8 border-2 border-dashed rounded-lg text-center transition-colors duration-200 ${
          isDragActive 
            ? 'border-emerald-400 bg-slate-800/50' 
            : 'border-slate-700 hover:border-slate-500 bg-slate-800/20'
        }`}
      >
        <input
          type="file"
          id="csv-upload"
          className="hidden"
          accept=".csv, text/csv"
          onChange={handleChange}
        />
        
        <label htmlFor="csv-upload" className="cursor-pointer block w-full h-full">
          <svg
            className="mx-auto h-12 w-12 text-slate-400 mb-3 pointer-events-none"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4-4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          
          {file ? (
            <p className="text-emerald-400 font-medium break-all pointer-events-none">Selected: {file.name}</p>
          ) : (
            <p className="text-slate-300 pointer-events-none">
              CSV file ko yahan <span className="text-emerald-400 font-medium">Drag & Drop</span> karein ya <span className="underline">Browse</span> karein
            </p>
          )}
          <p className="text-xs text-slate-500 mt-1 pointer-events-none">Sirf .csv files allowed hain</p>
        </label>
      </div>

      {/* Upload & Action Modals Layout */}
      <div className="mt-6 flex gap-4">
        {file && (
          <button
            onClick={() => {
              setFile(null);
              setMessage({ type: '', text: '', details: null });
            }}
            className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-medium transition"
            disabled={loading}
          >
            Cancel
          </button>
        )}
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className={`flex-1 px-4 py-2 rounded-lg font-medium transition text-center ${
            !file || loading
              ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
              : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold'
          }`}
        >
          {loading ? 'Processing 500 Products...' : 'Import Products'}
        </button>
      </div>

      {/* Alert Component Message Triggers */}
      {message.text && (
        <div
          className={`mt-4 p-4 rounded-lg text-sm transition-all duration-300 ${
            message.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-left'
              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20 text-left'
          }`}
        >
          <div className="font-semibold text-center mb-1">{message.text}</div>
          
          {/* 🆕 Loop built to render array details inside screen blocks cleanly if they ever fail */}
          {message.details && Array.isArray(message.details) && (
            <ul className="mt-2 list-disc list-inside text-xs text-rose-300 space-y-1 bg-black/20 p-2 rounded border border-rose-500/10">
              {message.details.map((detail, index) => (
                <li key={index}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default BulkImport;