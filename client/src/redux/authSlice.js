import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { registerApi, loginApi, getMeApi } from '../api/authApi';

const persistAuth = (data) => {
  localStorage.setItem('user', JSON.stringify({
    token: data.token,
    refreshToken: data.refreshToken,
  }));
  localStorage.setItem('token', data.token); // backward compatibility — purani files isse access karti hain
};
export const registerUser = createAsyncThunk(
  'auth/register',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await registerApi(formData);
      persistAuth(data);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await loginApi(formData);
      persistAuth(data);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
  }
);

export const loadUser = createAsyncThunk(
  'auth/loadUser',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await getMeApi();
      return data;
    } catch (err) {
      return rejectWithValue('Session expired');
    }
  }
);

const storedUser = (() => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

const authSlice = createSlice({
  name: 'auth',
   initialState: {
    user:    null,
    token:   storedUser?.token || null,
    loading: storedUser?.token ? true : false,
    error: null,
  },
  reducers: {
    logout(state) {
      state.user  = null;
      state.token = null;
      localStorage.removeItem('user');
      localStorage.removeItem('token'); // dono clear karo
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(registerUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; s.token = a.payload.token; })
      .addCase(registerUser.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });

    builder
      .addCase(loginUser.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(loginUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; s.token = a.payload.token; })
      .addCase(loginUser.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });

    builder
      .addCase(loadUser.pending,   (s) => { s.loading = true; })
      .addCase(loadUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; })
      .addCase(loadUser.rejected,  (s) => { s.loading = false; s.user = null; s.token = null; localStorage.removeItem('user'); localStorage.removeItem('token'); });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;