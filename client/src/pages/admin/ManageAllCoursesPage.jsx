import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllCourses, deleteCourse, togglePublish } from '../../store/slices/courseSlice';
import Spinner from '../../components/common/Spinner';
import Toast from '../../components/common/Toast';

const ManageAllCoursesPage = () => {
  const dispatch = useDispatch();
  const { allCourses, loading } = useSelector((s) => s.courses);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    dispatch(fetchAllCourses());
  }, [dispatch]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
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

      <h1 className="text-2xl font-bold text-gray-900 mb-6">All Courses</h1>

      {loading ? (
        <div className="py-12"><Spinner /></div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Course</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700 hidden md:table-cell">Instructor</th>
                <th className="px-4 py-3 text-center font-semibold text-gray-700">Status</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allCourses.map((course) => (
                <tr key={course._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{course.title}</div>
                    <div className="text-xs text-gray-400">{course.category}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{course.instructor?.name}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => handleToggle(course._id)}>
                      <span className={`badge cursor-pointer ${course.isPublished ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(course._id, course.title)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {allCourses.length === 0 && <p className="text-center text-gray-500 py-8">No courses found.</p>}
        </div>
      )}
    </div>
  );
};

export default ManageAllCoursesPage;
