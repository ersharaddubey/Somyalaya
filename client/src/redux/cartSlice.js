import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getCartApi, addToCartApi, updateCartItemApi, removeCartItemApi, clearCartApi } from '../api/cartApi';

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await getCartApi();
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Cart failed to load');
  }
});

export const addItemToCart = createAsyncThunk('cart/add', async ({ productId, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await addToCartApi(productId, quantity);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add to cart');
  }
});

export const updateCartItemQty = createAsyncThunk('cart/update', async ({ productId, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await updateCartItemApi(productId, quantity);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Cart failed to update');
  }
});

export const removeItemFromCart = createAsyncThunk('cart/remove', async (productId, { rejectWithValue }) => {
  try {
    const { data } = await removeCartItemApi(productId);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Item failed to be removed');
  }
});

export const clearCartItems = createAsyncThunk('cart/clear', async (_, { rejectWithValue }) => {
  try {
    const { data } = await clearCartApi();
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Cart failed to clear');
  }
});

const initialState = {
  items: [],
  loading: false,
  error: null
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    resetCart: state => {
      state.items = [];
      state.error = null;
    }
  },
  extraReducers: builder => {
    const setCart = (state, action) => {
      state.loading = false;
      state.items = action.payload?.items || [];
    };
    const setLoading = state => {
      state.loading = true;
      state.error = null;
    };
    const setError = (state, action) => {
      state.loading = false;
      state.error = action.payload;
    };
    builder
      .addCase(fetchCart.pending, setLoading)
      .addCase(fetchCart.fulfilled, setCart)
      .addCase(fetchCart.rejected, setError)
      .addCase(addItemToCart.pending, setLoading)
      .addCase(addItemToCart.fulfilled, setCart)
      .addCase(addItemToCart.rejected, setError)
      .addCase(updateCartItemQty.pending, setLoading)
      .addCase(updateCartItemQty.fulfilled, setCart)
      .addCase(updateCartItemQty.rejected, setError)
      .addCase(removeItemFromCart.pending, setLoading)
      .addCase(removeItemFromCart.fulfilled, setCart)
      .addCase(removeItemFromCart.rejected, setError)
      .addCase(clearCartItems.pending, setLoading)
      .addCase(clearCartItems.fulfilled, setCart)
      .addCase(clearCartItems.rejected, setError);
  }
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;
