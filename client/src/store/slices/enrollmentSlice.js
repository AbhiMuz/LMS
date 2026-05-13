import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const enroll = createAsyncThunk('enrollments/enroll', async (courseId, { rejectWithValue }) => {
  try {
    const res = await api.post('/enrollments', { courseId });
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Enrollment failed');
  }
});

export const fetchMyEnrollments = createAsyncThunk('enrollments/fetchMy', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/enrollments/my');
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch enrollments');
  }
});

export const fetchCourseStudents = createAsyncThunk('enrollments/fetchStudents', async (courseId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/enrollments/course/${courseId}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch students');
  }
});

export const markLessonComplete = createAsyncThunk('enrollments/markComplete', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/enrollments/progress', data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to mark complete');
  }
});

export const unenroll = createAsyncThunk('enrollments/unenroll', async (courseId, { rejectWithValue }) => {
  try {
    await api.delete(`/enrollments/${courseId}`);
    return courseId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to unenroll');
  }
});

const enrollmentSlice = createSlice({
  name: 'enrollments',
  initialState: { enrolledCourses: [], courseStudents: [], loading: false, error: null },
  reducers: {
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(enroll.fulfilled, (state, action) => { state.enrolledCourses.push(action.payload); })
      .addCase(enroll.rejected, (state, action) => { state.error = action.payload; })

      .addCase(fetchMyEnrollments.pending, (state) => { state.loading = true; })
      .addCase(fetchMyEnrollments.fulfilled, (state, action) => { state.loading = false; state.enrolledCourses = action.payload; })
      .addCase(fetchMyEnrollments.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(fetchCourseStudents.pending, (state) => { state.loading = true; })
      .addCase(fetchCourseStudents.fulfilled, (state, action) => { state.loading = false; state.courseStudents = action.payload; })
      .addCase(fetchCourseStudents.rejected, (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(markLessonComplete.fulfilled, (state, action) => {
        const idx = state.enrolledCourses.findIndex((e) => String(e.course?._id || e.course) === String(action.payload.course));
        if (idx !== -1) state.enrolledCourses[idx] = { ...state.enrolledCourses[idx], ...action.payload };
      })
      .addCase(unenroll.fulfilled, (state, action) => {
        state.enrolledCourses = state.enrolledCourses.filter(
          (e) => String(e.course?._id || e.course) !== String(action.payload)
        );
      });
  },
});

export const { clearError } = enrollmentSlice.actions;
export default enrollmentSlice.reducer;
