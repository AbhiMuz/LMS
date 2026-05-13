import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const fetchQuizzesByCourse = createAsyncThunk('quizzes/fetchByCourse', async (courseId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/quizzes/course/${courseId}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch quizzes');
  }
});

export const fetchQuizById = createAsyncThunk('quizzes/fetchById', async (quizId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/quizzes/${quizId}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch quiz');
  }
});

export const createQuiz = createAsyncThunk('quizzes/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/quizzes', data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create quiz');
  }
});

export const updateQuiz = createAsyncThunk('quizzes/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/quizzes/${id}`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update quiz');
  }
});

export const deleteQuiz = createAsyncThunk('quizzes/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/quizzes/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete quiz');
  }
});

export const submitQuizAttempt = createAsyncThunk('quizzes/submit', async ({ quizId, answers }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/quizzes/${quizId}/attempt`, { answers });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to submit quiz');
  }
});

export const fetchMyAttempt = createAsyncThunk('quizzes/myAttempt', async (quizId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/quizzes/${quizId}/attempt`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || null);
  }
});

export const fetchQuizPerformance = createAsyncThunk('quizzes/performance', async (courseId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/quizzes/course/${courseId}/performance`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch performance data');
  }
});

const quizSlice = createSlice({
  name: 'quizzes',
  initialState: {
    quizzes: [],
    quiz: null,
    attempt: null,
    performance: [],
    loading: false,
    submitting: false,
    error: null,
  },
  reducers: {
    clearQuiz(state) { state.quiz = null; state.attempt = null; },
    clearQuizzes(state) { state.quizzes = []; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuizzesByCourse.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchQuizzesByCourse.fulfilled, (state, action) => { state.loading = false; state.quizzes = action.payload; })
      .addCase(fetchQuizzesByCourse.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchQuizById.pending, (state) => { state.loading = true; })
      .addCase(fetchQuizById.fulfilled, (state, action) => { state.loading = false; state.quiz = action.payload; })
      .addCase(fetchQuizById.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(createQuiz.fulfilled, (state, action) => { state.quizzes.unshift(action.payload); })
      .addCase(updateQuiz.fulfilled, (state, action) => {
        const idx = state.quizzes.findIndex((q) => q._id === action.payload._id);
        if (idx !== -1) state.quizzes[idx] = action.payload;
      })
      .addCase(deleteQuiz.fulfilled, (state, action) => {
        state.quizzes = state.quizzes.filter((q) => q._id !== action.payload);
      })

      .addCase(submitQuizAttempt.pending, (state) => { state.submitting = true; state.error = null; })
      .addCase(submitQuizAttempt.fulfilled, (state, action) => { state.submitting = false; state.attempt = action.payload; })
      .addCase(submitQuizAttempt.rejected, (state, action) => { state.submitting = false; state.error = action.payload; })

      .addCase(fetchMyAttempt.fulfilled, (state, action) => { state.attempt = action.payload; })

      .addCase(fetchQuizPerformance.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchQuizPerformance.fulfilled, (state, action) => { state.loading = false; state.performance = action.payload; })
      .addCase(fetchQuizPerformance.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { clearQuiz, clearQuizzes } = quizSlice.actions;
export default quizSlice.reducer;
