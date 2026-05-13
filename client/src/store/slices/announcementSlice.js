import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const fetchCourseAnnouncements = createAsyncThunk('announcements/fetchByCourse', async (courseId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/announcements/course/${courseId}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch announcements');
  }
});

export const createAnnouncement = createAsyncThunk('announcements/create', async ({ courseId, title, body }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/announcements/course/${courseId}`, { title, body });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create announcement');
  }
});

export const deleteAnnouncement = createAsyncThunk('announcements/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/announcements/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete announcement');
  }
});

const announcementSlice = createSlice({
  name: 'announcements',
  initialState: {
    announcements: [],
    loading: false,
    submitting: false,
    error: null,
  },
  reducers: {
    clearAnnouncements(state) { state.announcements = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourseAnnouncements.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCourseAnnouncements.fulfilled, (state, action) => { state.loading = false; state.announcements = action.payload; })
      .addCase(fetchCourseAnnouncements.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(createAnnouncement.pending, (state) => { state.submitting = true; state.error = null; })
      .addCase(createAnnouncement.fulfilled, (state, action) => { state.submitting = false; state.announcements.unshift(action.payload); })
      .addCase(createAnnouncement.rejected, (state, action) => { state.submitting = false; state.error = action.payload; })

      .addCase(deleteAnnouncement.fulfilled, (state, action) => {
        state.announcements = state.announcements.filter((a) => a._id !== action.payload);
      });
  },
});

export const { clearAnnouncements } = announcementSlice.actions;
export default announcementSlice.reducer;
