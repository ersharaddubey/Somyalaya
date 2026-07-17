import API from './axios';

export const getCartApi = () => API.get('/customer/cart');
export const addToCartApi = (productId, quantity = 1) => API.post('/customer/cart/add', { productId, quantity });
export const updateCartItemApi = (productId, quantity) => API.patch(`/customer/cart/item/${productId}`, { quantity });
export const removeCartItemApi = productId => API.delete(`/customer/cart/item/${productId}`);
export const clearCartApi = () => API.delete('/customer/cart/clear');
