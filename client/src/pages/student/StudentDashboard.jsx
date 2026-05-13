import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyEnrollments } from '../../store/slices/enrollmentSlice';
import { fetchRecommendedCourses } from '../../store/slices/courseSlice';
import useAuth from '../../hooks/useAuth';
import StatCard from '../../components/dashboard/StatCard';
import EnrolledCourseRow from '../../components/dashboard/EnrolledCourseRow';
import CourseCard from '../../components/course/CourseCard';
import Spinner from '../../components/common/Spinner';

const StudentDashboard = () => {
  const dispatch = useDispatch();
  const { enrolledCourses, loading } = useSelector((s) => s.enrollments);
  const { recommendedCourses } = useSelector((s) => s.courses);
  const { user } = useAuth();

  useEffect(() => {
    dispatch(fetchMyEnrollments());
    dispatch(fetchRecommendedCourses());
  }, [dispatch]);

  const completedCourses = enrolledCourses.filter((e) => e.progress === 100).length;
  const inProgress = enrolledCourses.filter((e) => e.progress > 0 && e.progress < 100).length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <p className="text-gray-500">Continue your learning journey.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="Enrolled Courses" value={enrolledCourses.length} icon="📚" color="blue" />
        <StatCard label="In Progress" value={inProgress} icon="⏳" color="orange" />
        <StatCard label="Completed" value={completedCourses} icon="🎓" color="green" />
      </div>

      {recommendedCourses.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recommended for You</h2>
            <Link to="/courses" className="text-blue-600 hover:underline text-sm font-medium">Browse all →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedCourses.slice(0, 6).map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        </div>
      )}

      {recommendedCourses.length === 0 && user?.onboardingCompleted && (
        <div className="mb-8 card p-6 text-center bg-blue-50 border border-blue-100">
          <p className="text-gray-600 text-sm mb-2">No courses found in your selected areas yet.</p>
          <Link to="/courses" className="text-blue-600 hover:underline text-sm font-medium">Browse all courses →</Link>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">My Courses</h2>
        <Link to="/courses" className="text-blue-600 hover:underline text-sm font-medium">Browse more →</Link>
      </div>

      {loading ? (
        <div className="py-12"><Spinner /></div>
      ) : enrolledCourses.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-500 mb-4">You haven&apos;t enrolled in any courses yet.</p>
          <Link to="/courses" className="btn-primary">Browse Courses</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {enrolledCourses.map((enrollment) => (
            enrollment.course && <EnrolledCourseRow key={enrollment._id} enrollment={enrollment} />
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
