import API from './axios';
export const getCartApi=()=>API.get('/customer/cart');
export const addToCartApi=(productId,quantity=1,size,additionalOptions=[])=>API.post('/customer/cart/add',{productId,quantity,size,additionalOptions});
export const updateCartItemApi=(itemId,quantity)=>API.patch(`/customer/cart/item/${itemId}`,{quantity});
export const removeCartItemApi=itemId=>API.delete(`/customer/cart/item/${itemId}`);
export const clearCartApi=()=>API.delete('/customer/cart/clear');