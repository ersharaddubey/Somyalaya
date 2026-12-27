import API from './axios';

// ---- Public (Decor Store frontend) ----
export const getProductsApi = (params = {}) => API.get('/products', { params });
export const getProductFacetsApi = () => API.get('/products/facets');
export const getProductCategoriesApi = () => API.get('/products/categories');
export const getProductBySlugApi = slug => API.get(`/products/${slug}`);

// ---- Admin ----
export const getAdminProductsApi = (params = {}) => API.get('/admin/products', { params });
export const getAdminProductByIdApi = id => API.get(`/admin/products/${id}`);

export const createProductApi = formData => API.post('/admin/products', formData);

export const updateProductApi = (id, formData) => API.put(`/admin/products/${id}`, formData);

export const deleteProductApi = id => API.delete(`/admin/products/${id}`);

export const bulkUpdateProductsApi = payload => API.patch('/admin/products/bulk-update', payload);