import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchQuizzesByCourse, deleteQuiz } from '../../store/slices/quizSlice';
import { fetchCourse } from '../../store/slices/courseSlice';
import Spinner from '../../components/common/Spinner';
import Toast from '../../components/common/Toast';

const ManageQuizzesPage = () => {
  const { courseId } = useParams();
  const dispatch = useDispatch();
  const { quizzes, loading } = useSelector((s) => s.quizzes);
  const { course } = useSelector((s) => s.courses);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    dispatch(fetchQuizzesByCourse(courseId));
    dispatch(fetchCourse(courseId));
  }, [courseId, dispatch]);

  const handleDelete = async (quiz) => {
    if (!window.confirm(`Delete quiz "${quiz.title}"? All student attempts will also be deleted.`)) return;
    const result = await dispatch(deleteQuiz(quiz._id));
    if (deleteQuiz.fulfilled.match(result)) setToast({ msg: 'Quiz deleted', type: 'success' });
    else setToast({ msg: result.payload, type: 'error' });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900">Quizzes</h1>
        <div className="flex gap-2">
          <Link to={`/instructor/courses/${courseId}/quizzes/performance`} className="btn-secondary">Performance</Link>
          <Link to={`/instructor/courses/${courseId}/quizzes/new`} className="btn-primary">+ Add Quiz</Link>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        {course && (
          <p className="text-gray-500 text-sm">
            Course: <span className="font-medium text-gray-700">{course.title}</span>
          </p>
        )}
        <Link to={`/instructor/courses/${courseId}/lessons`} className="text-sm text-blue-600 hover:underline ml-auto">
          ← Back to Lessons
        </Link>
      </div>

      {loading ? (
        <div className="py-12"><Spinner /></div>
      ) : quizzes.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <p className="text-gray-500 mb-4">No quizzes yet for this course.</p>
          <Link to={`/instructor/courses/${courseId}/quizzes/new`} className="btn-primary">Create First Quiz</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz, i) => (
            <div key={quiz._id} className="card p-4 flex items-center gap-4">
              <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 text-sm flex items-center justify-center font-semibold flex-shrink-0">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{quiz.title}</p>
                <p className="text-xs text-gray-500">
                  {quiz.questions?.length ?? 0} question{(quiz.questions?.length ?? 0) !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex gap-3 flex-shrink-0">
                <Link
                  to={`/instructor/courses/${courseId}/quizzes/${quiz._id}/edit`}
                  className="text-sm text-gray-600 hover:text-blue-600 font-medium"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(quiz)}
                  className="text-sm text-red-500 hover:text-red-700 font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageQuizzesPage;
