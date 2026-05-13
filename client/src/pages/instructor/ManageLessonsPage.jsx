import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLessons, deleteLesson, reorderLesson } from '../../store/slices/lessonSlice';
import { fetchCourse } from '../../store/slices/courseSlice';
import Spinner from '../../components/common/Spinner';
import Toast from '../../components/common/Toast';

const ManageLessonsPage = () => {
  const { id: courseId } = useParams();
  const dispatch = useDispatch();
  const { lessons, loading } = useSelector((s) => s.lessons);
  const { course } = useSelector((s) => s.courses);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    dispatch(fetchLessons(courseId));
    dispatch(fetchCourse(courseId));
  }, [courseId, dispatch]);

  const handleDelete = async (lessonId, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    const result = await dispatch(deleteLesson({ courseId, lessonId }));
    if (deleteLesson.fulfilled.match(result)) setToast({ msg: 'Lesson deleted', type: 'success' });
    else setToast({ msg: result.payload, type: 'error' });
  };

  const handleMoveUp = async (lesson, i) => {
    if (i === 0) return;
    const prev = lessons[i - 1];
    await Promise.all([
      dispatch(reorderLesson({ courseId, lessonId: lesson._id, order: prev.order })),
      dispatch(reorderLesson({ courseId, lessonId: prev._id, order: lesson.order })),
    ]);
    dispatch(fetchLessons(courseId));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900">Lessons</h1>
        <div className="flex gap-2">
          <Link to={`/instructor/courses/${courseId}/announcements`} className="btn-secondary">Announcements</Link>
          <Link to={`/instructor/courses/${courseId}/quizzes`} className="btn-secondary">Quizzes</Link>
          <Link to={`/instructor/courses/${courseId}/lessons/new`} className="btn-primary">+ Add Lesson</Link>
        </div>
      </div>
      {course && <p className="text-gray-500 text-sm mb-6">Course: <span className="font-medium text-gray-700">{course.title}</span></p>}

      {loading ? (
        <div className="py-12"><Spinner /></div>
      ) : lessons.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-500 mb-4">No lessons yet.</p>
          <Link to={`/instructor/courses/${courseId}/lessons/new`} className="btn-primary">Add First Lesson</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson, i) => (
            <div key={lesson._id} className="card p-4 flex items-center gap-3">
              <div className="flex flex-col gap-1">
                <button onClick={() => handleMoveUp(lesson, i)} disabled={i === 0} className="text-gray-400 hover:text-gray-600 disabled:opacity-20 leading-none">▲</button>
                <button onClick={() => dispatch(reorderLesson({ courseId, lessonId: lesson._id, order: lesson.order + 1 })).then(() => dispatch(fetchLessons(courseId)))} disabled={i === lessons.length - 1} className="text-gray-400 hover:text-gray-600 disabled:opacity-20 leading-none">▼</button>
              </div>
              <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-600 text-sm flex items-center justify-center font-medium flex-shrink-0">
                {lesson.order}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{lesson.title}</p>
                {lesson.duration > 0 && <p className="text-xs text-gray-500">{Math.round(lesson.duration / 60)} min</p>}
              </div>
              <div className="flex gap-2">
                <Link to={`/instructor/courses/${courseId}/lessons/${lesson._id}/edit`} className="text-gray-600 hover:text-blue-600 text-sm">Edit</Link>
                <button onClick={() => handleDelete(lesson._id, lesson.title)} className="text-red-500 hover:text-red-700 text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageLessonsPage;
