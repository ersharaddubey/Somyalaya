import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import cityServicesReducer from '../pages/public/Network/cityServicesSlice';
<<<<<<< HEAD
import cartReducer from './cartSlice';
export const store = configureStore({
  reducer: {
    auth: authReducer,
    cityServices: cityServicesReducer,
    cart: cartReducer
=======
export const store = configureStore({
  reducer: {
    auth: authReducer,
    cityServices: cityServicesReducer
>>>>>>> 18e800abad944e043686af0d7e67cef228a154b6
  }
});
export default store;
