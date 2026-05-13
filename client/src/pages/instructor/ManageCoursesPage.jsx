import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyCourses, deleteCourse, togglePublish } from '../../store/slices/courseSlice';
import Spinner from '../../components/common/Spinner';
import Toast from '../../components/common/Toast';

const ManageCoursesPage = () => {
  const dispatch = useDispatch();
  const { myCourses, loading } = useSelector((s) => s.courses);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    dispatch(fetchMyCourses());
  }, [dispatch]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const result = await dispatch(deleteCourse(id));
    if (deleteCourse.fulfilled.match(result)) setToast({ msg: 'Course deleted', type: 'success' });
    else setToast({ msg: result.payload, type: 'error' });
  };

  const handleToggle = async (id) => {
    const result = await dispatch(togglePublish(id));
    if (togglePublish.fulfilled.match(result)) {
      setToast({ msg: result.payload.isPublished ? 'Course published' : 'Course unpublished', type: 'success' });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Manage Courses</h1>
        <Link to="/instructor/courses/new" className="btn-primary">+ New Course</Link>
      </div>

      {loading ? (
        <div className="py-12"><Spinner /></div>
      ) : myCourses.length === 0 ? (
        <div className="card p-16 text-center">
          <p className="text-gray-500 mb-4">No courses yet.</p>
          <Link to="/instructor/courses/new" className="btn-primary">Create Course</Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Title</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700 hidden md:table-cell">Level</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-700">Status</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {myCourses.map((course) => (
                <tr key={course._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{course.title}</div>
                    <div className="text-xs text-gray-500">{course.category}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{course.level}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => handleToggle(course._id)}>
                      <span className={`badge cursor-pointer ${course.isPublished ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <Link to={`/instructor/courses/${course._id}/lessons`} className="text-blue-600 hover:underline text-xs">Lessons</Link>
                    <Link to={`/instructor/courses/${course._id}/edit`} className="text-gray-600 hover:underline text-xs">Edit</Link>
                    <button onClick={() => handleDelete(course._id, course.title)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageCoursesPage;
