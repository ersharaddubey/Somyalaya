import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchPublicCities = createAsyncThunk(
  'cityServices/fetchPublic',
  async (_, { rejectWithValue }) => {
    try {
      const baseURL = import.meta.env.VITE_API_URL;
      
      console.log('[DEBUG] VITE_API_URL:', baseURL);           // ← Yeh line important hai
      console.log('[DEBUG] Full URL:', `${baseURL}/api/city-services/public`);

      if (!baseURL) {
        throw new Error('VITE_API_URL is missing in environment');
      }

      const { data } = await axios.get(`${baseURL}/api/city-services/public`);
      
      return Array.isArray(data?.data) ? data.data : [];
    } catch (err) {
      console.error('[DEBUG] API Error:', err.message, err.response?.data);
      return rejectWithValue(
        err.response?.data?.message || err.message || 'Failed to load cities'
      );
    }
  }
);

const cityServicesSlice = createSlice({
  name: 'cityServices',
  initialState: {
    cities: [],
    activeCity: null,
    loading: false,
    error: null,
  },
  reducers: {
    setActiveCity(state, action) {
      state.activeCity = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPublicCities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPublicCities.fulfilled, (state, action) => {
        state.loading = false;
        state.cities = action.payload;
        if (!state.activeCity && action.payload.length > 0) {
          state.activeCity = action.payload[0];
        }
      })
      .addCase(fetchPublicCities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setActiveCity } = cityServicesSlice.actions;
export default cityServicesSlice.reducer;
