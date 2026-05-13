import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import courseReducer from './slices/courseSlice';
import lessonReducer from './slices/lessonSlice';
import enrollmentReducer from './slices/enrollmentSlice';
import quizReducer from './slices/quizSlice';
import reviewReducer from './slices/reviewSlice';
import announcementReducer from './slices/announcementSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    courses: courseReducer,
    lessons: lessonReducer,
    enrollments: enrollmentReducer,
    quizzes: quizReducer,
    reviews: reviewReducer,
    announcements: announcementReducer,
  },
});

export default store;
