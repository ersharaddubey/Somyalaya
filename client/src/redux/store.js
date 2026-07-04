import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import cityServicesReducer from '../pages/public/Network/cityServicesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cityServices: cityServicesReducer,
  },
});

export default store;
