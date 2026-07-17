import API from './axios';

export const placeOrderApi = shippingAddress => API.post('/customer/orders', { shippingAddress });
export const createPaymentOrderApi = orderId => API.post(`/customer/orders/${orderId}/create-payment`);
export const verifyOrderPaymentApi = orderId => API.get(`/customer/orders/${orderId}/verify`);
export const createRazorpayOrderApi = orderId => API.post(`/customer/orders/${orderId}/razorpay/create-order`);
export const verifyRazorpayPaymentApi = (orderId, payload) => API.post(`/customer/orders/${orderId}/razorpay/verify`, payload);
export const getMyOrdersApi = () => API.get('/customer/orders');
export const getMyOrderByIdApi = orderId => API.get(`/customer/orders/${orderId}`);

// Admin
export const getAdminOrdersApi = (params = {}) => API.get('/admin/orders', { params });
export const updateOrderStatusApi = (orderId, orderStatus) => API.patch(`/admin/orders/${orderId}/status`, { orderStatus });
