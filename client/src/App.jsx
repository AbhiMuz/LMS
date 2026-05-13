import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loadUser } from './store/slices/authSlice';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleRoute from './components/common/RoleRoute';

import HomePage from './pages/public/HomePage';
import CourseCatalogPage from './pages/public/CourseCatalogPage';
import CourseDetailPage from './pages/public/CourseDetailPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import OnboardingPage from './pages/auth/OnboardingPage';

import StudentDashboard from './pages/student/StudentDashboard';
import MyCoursesPage from './pages/student/MyCoursesPage';
import LessonViewPage from './pages/student/LessonViewPage';

import InstructorDashboard from './pages/instructor/InstructorDashboard';
import ManageCoursesPage from './pages/instructor/ManageCoursesPage';
import CourseFormPage from './pages/instructor/CourseFormPage';
import ManageLessonsPage from './pages/instructor/ManageLessonsPage';
import LessonFormPage from './pages/instructor/LessonFormPage';
import ManageQuizzesPage from './pages/instructor/ManageQuizzesPage';
import QuizFormPage from './pages/instructor/QuizFormPage';
import QuizPerformancePage from './pages/instructor/QuizPerformancePage';
import ManageAnnouncementsPage from './pages/instructor/ManageAnnouncementsPage';
import QuizAttemptPage from './pages/student/QuizAttemptPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import ManageAllCoursesPage from './pages/admin/ManageAllCoursesPage';

import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) dispatch(loadUser());
    else dispatch({ type: 'auth/loadUser/rejected' });
  }, [dispatch]);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CourseCatalogPage />} />
          <Route path="/courses/:id" element={<CourseDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/onboarding" element={
            <ProtectedRoute><RoleRoute roles={['student']}><OnboardingPage /></RoleRoute></ProtectedRoute>
          } />

          {/* Student */}
          <Route path="/student/dashboard" element={
            <ProtectedRoute><RoleRoute roles={['student']}><StudentDashboard /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/student/my-courses" element={
            <ProtectedRoute><RoleRoute roles={['student']}><MyCoursesPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/student/courses/:courseId/lessons" element={
            <ProtectedRoute><RoleRoute roles={['student']}><LessonViewPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/student/courses/:courseId/lessons/:lessonId" element={
            <ProtectedRoute><RoleRoute roles={['student']}><LessonViewPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/student/courses/:courseId/quizzes/:quizId" element={
            <ProtectedRoute><RoleRoute roles={['student']}><QuizAttemptPage /></RoleRoute></ProtectedRoute>
          } />

          {/* Instructor */}
          <Route path="/instructor/dashboard" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><InstructorDashboard /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><ManageCoursesPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/new" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><CourseFormPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:id/edit" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><CourseFormPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:id/lessons" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><ManageLessonsPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:id/lessons/new" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><LessonFormPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:id/lessons/:lessonId/edit" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><LessonFormPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:courseId/announcements" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><ManageAnnouncementsPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:courseId/quizzes" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><ManageQuizzesPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:courseId/quizzes/performance" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><QuizPerformancePage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:courseId/quizzes/new" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><QuizFormPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/instructor/courses/:courseId/quizzes/:quizId/edit" element={
            <ProtectedRoute><RoleRoute roles={['instructor', 'admin']}><QuizFormPage /></RoleRoute></ProtectedRoute>
          } />

          {/* Admin */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute><RoleRoute roles={['admin']}><AdminDashboard /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute><RoleRoute roles={['admin']}><ManageUsersPage /></RoleRoute></ProtectedRoute>
          } />
          <Route path="/admin/courses" element={
            <ProtectedRoute><RoleRoute roles={['admin']}><ManageAllCoursesPage /></RoleRoute></ProtectedRoute>
          } />

          {/* Profile */}
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default App;
