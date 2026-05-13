import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const fetchLessons = createAsyncThunk('lessons/fetchAll', async (courseId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/courses/${courseId}/lessons`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch lessons');
  }
});

export const fetchLesson = createAsyncThunk('lessons/fetchOne', async ({ courseId, lessonId }, { rejectWithValue }) => {
  try {
    const res = await api.get(`/courses/${courseId}/lessons/${lessonId}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch lesson');
  }
});

export const createLesson = createAsyncThunk('lessons/create', async ({ courseId, data }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/courses/${courseId}/lessons`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create lesson');
  }
});

export const updateLesson = createAsyncThunk('lessons/update', async ({ courseId, lessonId, data }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/courses/${courseId}/lessons/${lessonId}`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update lesson');
  }
});

export const deleteLesson = createAsyncThunk('lessons/delete', async ({ courseId, lessonId }, { rejectWithValue }) => {
  try {
    await api.delete(`/courses/${courseId}/lessons/${lessonId}`);
    return lessonId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete lesson');
  }
});

export const reorderLesson = createAsyncThunk('lessons/reorder', async ({ courseId, lessonId, order }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/courses/${courseId}/lessons/${lessonId}/reorder`, { order });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to reorder');
  }
});

const lessonSlice = createSlice({
  name: 'lessons',
  initialState: { lessons: [], lesson: null, loading: false, error: null },
  reducers: {
    clearLesson(state) { state.lesson = null; },
    clearLessons(state) { state.lessons = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLessons.pending, (state) => { state.loading = true; })
      .addCase(fetchLessons.fulfilled, (state, action) => { state.loading = false; state.lessons = action.payload; })
      .addCase(fetchLessons.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchLesson.pending, (state) => { state.loading = true; })
      .addCase(fetchLesson.fulfilled, (state, action) => { state.loading = false; state.lesson = action.payload; })
      .addCase(fetchLesson.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(createLesson.fulfilled, (state, action) => {
        state.lessons.push(action.payload);
        state.lessons.sort((a, b) => a.order - b.order);
      })
      .addCase(updateLesson.fulfilled, (state, action) => {
        const idx = state.lessons.findIndex((l) => l._id === action.payload._id);
        if (idx !== -1) state.lessons[idx] = action.payload;
        if (state.lesson?._id === action.payload._id) state.lesson = action.payload;
      })
      .addCase(deleteLesson.fulfilled, (state, action) => {
        state.lessons = state.lessons.filter((l) => l._id !== action.payload);
      })
      .addCase(reorderLesson.fulfilled, (state, action) => {
        const idx = state.lessons.findIndex((l) => l._id === action.payload._id);
        if (idx !== -1) {
          state.lessons[idx] = action.payload;
          state.lessons.sort((a, b) => a.order - b.order);
        }
      });
  },
});

export const { clearLesson, clearLessons } = lessonSlice.actions;
export default lessonSlice.reducer;
