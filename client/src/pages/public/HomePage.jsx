import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCourses } from '../../store/slices/courseSlice';
import CourseGrid from '../../components/course/CourseGrid';
import Spinner from '../../components/common/Spinner';

const CATEGORIES = ['Web Development', 'Data Science', 'Mobile Development', 'Design', 'Business', 'Marketing'];

const HomePage = () => {
  const dispatch = useDispatch();
  const { courses, loading } = useSelector((state) => state.courses);

  useEffect(() => {
    dispatch(fetchCourses({ limit: 8 }));
  }, [dispatch]);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            Learn Without Limits
          </h1>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
            Explore thousands of courses taught by expert instructors. Start learning today and unlock your potential.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/courses" className="bg-white text-blue-700 font-semibold px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors">
              Browse Courses
            </Link>
            <Link to="/register" className="border-2 border-white text-white font-semibold px-8 py-3 rounded-lg hover:bg-white hover:text-blue-700 transition-colors">
              Start Teaching
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/courses?category=${encodeURIComponent(cat)}`}
                className="card p-4 text-center text-sm font-medium text-gray-700 hover:border-blue-300 hover:text-blue-600 transition-colors"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Featured Courses</h2>
            <Link to="/courses" className="text-blue-600 hover:underline font-medium text-sm">
              View all →
            </Link>
          </div>
          {loading ? <div className="py-12"><Spinner /></div> : <CourseGrid courses={courses} />}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-blue-600 text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-3">Become an Instructor</h2>
          <p className="text-blue-100 mb-6">Share your expertise and reach millions of students worldwide.</p>
          <Link to="/register" className="bg-white text-blue-600 font-semibold px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors">
            Start Teaching Today
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
