import { Link, useParams } from 'react-router-dom';

const LessonSidebar = ({ lessons, completedLessons = [], courseId, quizzes = [], announcements = [] }) => {
  const { lessonId } = useParams();

  return (
    <div className="card overflow-hidden">
      <div className="p-4 bg-gray-50 border-b border-gray-100">
        <h3 className="font-semibold text-gray-900">Course Content</h3>
        <p className="text-xs text-gray-500 mt-0.5">{completedLessons.length}/{lessons.length} completed</p>
      </div>
      <ul className="divide-y divide-gray-100 max-h-[calc(100vh-200px)] overflow-y-auto">
        {lessons.map((lesson, i) => {
          const isDone = completedLessons.includes(lesson._id);
          const isActive = lesson._id === lessonId;

          return (
            <li key={lesson._id}>
              <Link
                to={`/student/courses/${courseId}/lessons/${lesson._id}`}
                className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${isActive ? 'bg-blue-50 border-l-4 border-blue-600' : ''}`}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs flex-shrink-0 ${
                  isDone ? 'bg-green-500 text-white' : isActive ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {isDone ? '✓' : i + 1}
                </div>
                <span className={`text-sm flex-1 ${isActive ? 'font-medium text-blue-700' : 'text-gray-700'}`}>
                  {lesson.title}
                </span>
                {lesson.duration > 0 && (
                  <span className="text-xs text-gray-400">{Math.round(lesson.duration / 60)}m</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      {announcements.length > 0 && (
        <>
          <div className="p-4 bg-purple-50 border-t border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm">Announcements</h3>
            <p className="text-xs text-gray-500 mt-0.5">{announcements.length} announcement{announcements.length !== 1 ? 's' : ''}</p>
          </div>
          <ul className="divide-y divide-gray-100">
            {announcements.map((a) => (
              <li key={a._id} className="px-4 py-3">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-purple-400 flex-shrink-0 mt-1.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 leading-snug">{a.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(a.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </p>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{a.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {quizzes.length > 0 && (
        <>
          <div className="p-4 bg-orange-50 border-t border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm">Quizzes</h3>
            <p className="text-xs text-gray-500 mt-0.5">{quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''}</p>
          </div>
          <ul className="divide-y divide-gray-100">
            {quizzes.map((quiz) => (
              <li key={quiz._id}>
                <Link
                  to={`/student/courses/${courseId}/quizzes/${quiz._id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-orange-50 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <svg className="w-3 h-3 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-700 flex-1 truncate">{quiz.title}</span>
                  <span className="text-xs text-gray-400">{quiz.questionCount}q</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default LessonSidebar;
