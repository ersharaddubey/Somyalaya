import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import cityServicesReducer from '../pages/public/Network/cityServicesSlice';
import cartReducer from './cartSlice';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    cityServices: cityServicesReducer,
    cart: cartReducer
  }
});
export default store;
