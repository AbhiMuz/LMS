import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyEnrollments } from '../../store/slices/enrollmentSlice';
import ProgressBar from '../../components/dashboard/ProgressBar';
import Spinner from '../../components/common/Spinner';

const MyCoursesPage = () => {
  const dispatch = useDispatch();
  const { enrolledCourses, loading } = useSelector((s) => s.enrollments);

  useEffect(() => {
    dispatch(fetchMyEnrollments());
  }, [dispatch]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Courses</h1>

      {enrolledCourses.length === 0 ? (
        <div className="card p-16 text-center">
          <p className="text-gray-500 text-lg mb-4">You haven&apos;t enrolled in any courses yet.</p>
          <Link to="/courses" className="btn-primary">Browse Courses</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrolledCourses.filter((e) => e.course).map((enrollment) => {
            const course = enrollment.course;
            return (
              <div key={enrollment._id} className="card flex flex-col">
                <img
                  src={course.thumbnail || 'https://placehold.co/400x225/e2e8f0/94a3b8?text=Course'}
                  alt={course.title}
                  className="w-full h-40 object-cover rounded-t-xl"
                />
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{course.title}</h3>
                  <p className="text-sm text-gray-500 mb-4">{course.category}</p>
                  <div className="mt-auto">
                    <ProgressBar percent={enrollment.progress} />
                    <Link
                      to={`/student/courses/${course._id}/lessons`}
                      className="btn-primary w-full text-center mt-3 block"
                    >
                      {enrollment.progress === 100 ? 'Review Course' : enrollment.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyCoursesPage;
