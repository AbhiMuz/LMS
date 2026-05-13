import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchInstructorDashboard } from '../../store/slices/courseSlice';
import useAuth from '../../hooks/useAuth';
import Spinner from '../../components/common/Spinner';

const fmt = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);
const fmtCurrency = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const SummaryCard = ({ icon, label, value, subtitle, color }) => {
  const bg = { blue: 'bg-blue-50', green: 'bg-green-50', purple: 'bg-purple-50', orange: 'bg-orange-50' };
  const text = { blue: 'text-blue-600', green: 'text-green-600', purple: 'text-purple-600', orange: 'text-orange-600' };
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${bg[color]} ${text[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
};

const FileIcon = ({ fileType }) => {
  if (fileType === 'pdf') return (
    <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
      <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    </div>
  );
  if (fileType === 'video') return (
    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
      <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
  );
  return (
    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
      <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 015.656 0l4-4a4 4 0 01-5.656-5.656l-1.102 1.101" />
      </svg>
    </div>
  );
};

const InstructorDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { dashboardStats, dashboardCourses, recentLessons, loading } = useSelector((s) => s.courses);

  useEffect(() => {
    dispatch(fetchInstructorDashboard());
  }, [dispatch]);

  const maxEnrollments = dashboardCourses.reduce((m, c) => Math.max(m, c.enrollmentCount), 0);

  if (loading && !dashboardStats) {
    return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  }

  const stats = dashboardStats || { totalCourses: 0, totalStudents: 0, totalLessons: 0, potentialRevenue: 0 };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Instructor Dashboard</h1>
          <p className="text-gray-500 mt-0.5">Welcome back, {user?.name}</p>
        </div>
        <Link to="/instructor/courses/new" className="btn-primary self-start sm:self-auto">
          + New Course
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard icon="📖" label="Total Courses" value={fmt(stats.totalCourses)} color="blue" />
        <SummaryCard icon="👥" label="Total Students" value={fmt(stats.totalStudents)} color="green" />
        <SummaryCard icon="📋" label="Total Quizzes" value={fmt(stats.totalQuizzes ?? 0)} color="purple" />
        <SummaryCard
          icon="💰"
          label="Potential Revenue"
          value={fmtCurrency(stats.potentialRevenue)}
          subtitle="Based on enrollments"
          color="orange"
        />
      </div>

      {/* Recent Courses */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Your Courses</h2>
          <Link to="/instructor/courses" className="text-sm text-blue-600 hover:underline font-medium">Manage all →</Link>
        </div>

        {dashboardCourses.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-500 mb-4">You haven&apos;t created any courses yet.</p>
            <Link to="/instructor/courses/new" className="btn-primary">Create Your First Course</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboardCourses.slice(0, 6).map((course) => (
              <div key={course._id} className="card overflow-hidden hover:shadow-md transition-shadow">
                {/* Thumbnail */}
                <div className="h-36 bg-gray-100 relative overflow-hidden">
                  {course.thumbnail ? (
                    <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${course.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {course.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 text-sm truncate mb-1">{course.title}</h3>
                  <p className="text-blue-600 font-bold text-sm mb-3">
                    {course.price > 0 ? `$${course.price}` : 'Free'}
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-center border-t border-gray-100 pt-3">
                    <div>
                      <p className="text-base font-bold text-gray-900">{course.enrollmentCount}</p>
                      <p className="text-xs text-gray-400">Students</p>
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-900">{course.lessonCount}</p>
                      <p className="text-xs text-gray-400">Lessons</p>
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-900">{course.quizCount ?? 0}</p>
                      <p className="text-xs text-gray-400">Quizzes</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Link to={`/instructor/courses/${course._id}/lessons`} className="flex-1 text-center text-xs font-medium text-blue-600 border border-blue-200 rounded-lg py-1.5 hover:bg-blue-50 transition-colors">
                      Lessons
                    </Link>
                    <Link to={`/instructor/courses/${course._id}/quizzes`} className="flex-1 text-center text-xs font-medium text-orange-600 border border-orange-200 rounded-lg py-1.5 hover:bg-orange-50 transition-colors">
                      Quizzes
                    </Link>
                    <Link to={`/instructor/courses/${course._id}/edit`} className="flex-1 text-center text-xs font-medium text-gray-600 border border-gray-200 rounded-lg py-1.5 hover:bg-gray-50 transition-colors">
                      Edit
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Uploads + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent Uploads */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Uploads</h2>
          {recentLessons.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">No lessons uploaded yet.</p>
          ) : (
            <div className="space-y-3">
              {recentLessons.map((lesson) => (
                <div key={lesson._id} className="flex items-center gap-3">
                  <FileIcon fileType={lesson.fileType} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{lesson.title}</p>
                    <p className="text-xs text-gray-400 truncate">{lesson.course?.title}</p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">{fmtDate(lesson.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link to="/instructor/courses/new" className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50 transition-colors group">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-200 transition-colors">
                <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">Create Course</p>
                <p className="text-xs text-gray-400">Start a new course from scratch</p>
              </div>
            </Link>

            <button
              onClick={() => {
                if (dashboardCourses.length > 0) {
                  navigate(`/instructor/courses/${dashboardCourses[0]._id}/lessons/new`);
                } else {
                  navigate('/instructor/courses/new');
                }
              }}
              className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-purple-200 hover:bg-purple-50 transition-colors group text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0 group-hover:bg-purple-200 transition-colors">
                <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">Upload Lesson</p>
                <p className="text-xs text-gray-400">Add a video, PDF, or embedded lesson</p>
              </div>
            </button>

            <button
              onClick={() => {
                if (dashboardCourses.length > 0) {
                  navigate(`/instructor/courses/${dashboardCourses[0]._id}/quizzes/new`);
                } else {
                  navigate('/instructor/courses/new');
                }
              }}
              className="w-full flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-orange-200 hover:bg-orange-50 transition-colors group text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0 group-hover:bg-orange-200 transition-colors">
                <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">Create Quiz</p>
                <p className="text-xs text-gray-400">Test student knowledge</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Analytics: Course vs Enrollments */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Course Enrollments</h2>
        <p className="text-xs text-gray-400 mb-6">Students enrolled per course</p>

        {dashboardCourses.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No data yet.</p>
        ) : (
          <div className="space-y-4">
            {dashboardCourses.slice(0, 8).map((course) => {
              const pct = maxEnrollments > 0 ? (course.enrollmentCount / maxEnrollments) * 100 : 0;
              return (
                <div key={course._id} className="flex items-center gap-4">
                  <span className="w-36 text-sm text-gray-600 truncate flex-shrink-0" title={course.title}>
                    {course.title}
                  </span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-blue-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(pct, pct > 0 ? 2 : 0)}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 w-8 text-right flex-shrink-0">
                    {course.enrollmentCount}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};

export default InstructorDashboard;
