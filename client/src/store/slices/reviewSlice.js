import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const fetchCourseReviews = createAsyncThunk('reviews/fetchByCourse', async (courseId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/reviews/course/${courseId}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch reviews');
  }
});

export const submitReview = createAsyncThunk('reviews/submit', async ({ courseId, rating, comment }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/reviews/course/${courseId}`, { rating, comment });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to submit review');
  }
});

export const deleteReview = createAsyncThunk('reviews/delete', async (reviewId, { rejectWithValue }) => {
  try {
    await api.delete(`/reviews/${reviewId}`);
    return reviewId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete review');
  }
});

const reviewSlice = createSlice({
  name: 'reviews',
  initialState: {
    reviews: [],
    loading: false,
    submitting: false,
    error: null,
  },
  reducers: {
    clearReviews(state) { state.reviews = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourseReviews.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCourseReviews.fulfilled, (state, action) => { state.loading = false; state.reviews = action.payload; })
      .addCase(fetchCourseReviews.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(submitReview.pending, (state) => { state.submitting = true; state.error = null; })
      .addCase(submitReview.fulfilled, (state, action) => {
        state.submitting = false;
        const idx = state.reviews.findIndex((r) => r._id === action.payload._id);
        if (idx !== -1) state.reviews[idx] = action.payload;
        else state.reviews.unshift(action.payload);
      })
      .addCase(submitReview.rejected, (state, action) => { state.submitting = false; state.error = action.payload; })

      .addCase(deleteReview.fulfilled, (state, action) => {
        state.reviews = state.reviews.filter((r) => r._id !== action.payload);
      });
  },
});

export const { clearReviews } = reviewSlice.actions;
export default reviewSlice.reducer;
