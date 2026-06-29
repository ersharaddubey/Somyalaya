import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchPublicCities = createAsyncThunk(
  'cityServices/fetchPublic',
  async (_, { rejectWithValue }) => {
    try {
      // const { data } = await axios.get('/api/city-services/public'); local ke liye
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/city-services/public`);
      return Array.isArray(data.data) ? data.data : [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load cities');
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
