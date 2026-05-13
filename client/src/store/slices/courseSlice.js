import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const fetchCourses = createAsyncThunk('courses/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await api.get(`/courses?${query}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch courses');
  }
});

export const fetchCourse = createAsyncThunk('courses/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await api.get(`/courses/${id}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch course');
  }
});

export const createCourse = createAsyncThunk('courses/create', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/courses', data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create course');
  }
});

export const updateCourse = createAsyncThunk('courses/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/courses/${id}`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update course');
  }
});

export const deleteCourse = createAsyncThunk('courses/delete', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/courses/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete course');
  }
});

export const fetchMyCourses = createAsyncThunk('courses/fetchMy', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/courses/my');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch courses');
  }
});

export const togglePublish = createAsyncThunk('courses/togglePublish', async (id, { rejectWithValue }) => {
  try {
    const res = await api.put(`/courses/${id}/publish`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to toggle publish');
  }
});

export const fetchAllCourses = createAsyncThunk('courses/fetchAllAdmin', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/courses/admin/all');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch courses');
  }
});

export const fetchInstructorDashboard = createAsyncThunk('courses/instructorDashboard', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/courses/instructor/dashboard');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch dashboard');
  }
});

export const fetchRecommendedCourses = createAsyncThunk('courses/fetchRecommended', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/courses/recommended');
    return res.data.courses;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch recommendations');
  }
});

const courseSlice = createSlice({
  name: 'courses',
  initialState: {
    courses: [],
    course: null,
    myCourses: [],
    allCourses: [],
    recommendedCourses: [],
    totalPages: 1,
    currentPage: 1,
    total: 0,
    loading: false,
    error: null,
    filters: { search: '', category: '', level: '', minPrice: '', maxPrice: '' },
    dashboardStats: null,
    dashboardCourses: [],
    recentLessons: [],
  },
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters(state) {
      state.filters = { search: '', category: '', level: '', minPrice: '', maxPrice: '' };
    },
    clearCourse(state) {
      state.course = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourses.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.loading = false;
        state.courses = action.payload.courses;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.page;
        state.total = action.payload.total;
      })
      .addCase(fetchCourses.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchCourse.pending, (state) => { state.loading = true; })
      .addCase(fetchCourse.fulfilled, (state, action) => { state.loading = false; state.course = action.payload; })
      .addCase(fetchCourse.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(createCourse.fulfilled, (state, action) => { state.myCourses.unshift(action.payload); })
      .addCase(updateCourse.fulfilled, (state, action) => {
        const idx = state.myCourses.findIndex((c) => c._id === action.payload._id);
        if (idx !== -1) state.myCourses[idx] = action.payload;
        if (state.course?._id === action.payload._id) state.course = { ...state.course, ...action.payload };
      })
      .addCase(deleteCourse.fulfilled, (state, action) => {
        state.myCourses = state.myCourses.filter((c) => c._id !== action.payload);
        state.allCourses = state.allCourses.filter((c) => c._id !== action.payload);
      })
      .addCase(fetchMyCourses.pending, (state) => { state.loading = true; })
      .addCase(fetchMyCourses.fulfilled, (state, action) => { state.loading = false; state.myCourses = action.payload; })
      .addCase(fetchMyCourses.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(togglePublish.fulfilled, (state, action) => {
        const idx = state.myCourses.findIndex((c) => c._id === action.payload._id);
        if (idx !== -1) state.myCourses[idx] = action.payload;
        const idx2 = state.allCourses.findIndex((c) => c._id === action.payload._id);
        if (idx2 !== -1) state.allCourses[idx2] = action.payload;
      })
      .addCase(fetchAllCourses.pending, (state) => { state.loading = true; })
      .addCase(fetchAllCourses.fulfilled, (state, action) => { state.loading = false; state.allCourses = action.payload; })
      .addCase(fetchAllCourses.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchInstructorDashboard.pending, (state) => { state.loading = true; })
      .addCase(fetchInstructorDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboardStats = action.payload.stats;
        state.dashboardCourses = action.payload.courses;
        state.recentLessons = action.payload.recentLessons;
      })
      .addCase(fetchInstructorDashboard.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchRecommendedCourses.fulfilled, (state, action) => {
        state.recommendedCourses = action.payload;
      });
  },
});

export const { setFilters, clearFilters, clearCourse, clearError } = courseSlice.actions;
export default courseSlice.reducer;
