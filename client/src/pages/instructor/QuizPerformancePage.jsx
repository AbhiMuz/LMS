import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchQuizPerformance } from '../../store/slices/quizSlice';
import { fetchCourse } from '../../store/slices/courseSlice';
import Spinner from '../../components/common/Spinner';

const PercentageBadge = ({ pct }) => {
  const color = pct >= 80 ? 'bg-green-100 text-green-700' : pct >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700';
  return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>{pct}%</span>;
};

const QuizPerformancePage = () => {
  const { courseId } = useParams();
  const dispatch = useDispatch();
  const { performance, loading, error } = useSelector((s) => s.quizzes);
  const { course } = useSelector((s) => s.courses);

  useEffect(() => {
    dispatch(fetchQuizPerformance(courseId));
    dispatch(fetchCourse(courseId));
  }, [courseId, dispatch]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900">Quiz Performance</h1>
        <Link to={`/instructor/courses/${courseId}/quizzes`} className="text-sm text-blue-600 hover:underline">
          ← Back to Quizzes
        </Link>
      </div>

      {course && (
        <p className="text-gray-500 text-sm mb-6">
          Course: <span className="font-medium text-gray-700">{course.title}</span>
        </p>
      )}

      {loading ? (
        <div className="py-16 flex justify-center"><Spinner /></div>
      ) : error ? (
        <div className="card p-8 text-center text-red-500">{error}</div>
      ) : performance.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-orange-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-gray-500">No quiz attempts yet for this course.</p>
        </div>
      ) : (
        <>
          <div className="mb-4 text-sm text-gray-500">{performance.length} attempt{performance.length !== 1 ? 's' : ''}</div>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100 text-left">
                    <th className="px-4 py-3 font-semibold text-gray-600">#</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Student</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Quiz</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Score</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Percentage</th>
                    <th className="px-4 py-3 font-semibold text-gray-600">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {performance.map((row, i) => (
                    <tr key={row._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-gray-400">{i + 1}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{row.studentName}</p>
                        <p className="text-xs text-gray-400">{row.studentEmail}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{row.quizTitle}</td>
                      <td className="px-4 py-3 text-gray-700 font-medium">{row.score}/{row.total}</td>
                      <td className="px-4 py-3"><PercentageBadge pct={row.percentage} /></td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {new Date(row.attemptDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default QuizPerformancePage;
