import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchQuizById, fetchMyAttempt, submitQuizAttempt, clearQuiz } from '../../store/slices/quizSlice';
import Spinner from '../../components/common/Spinner';

const ScoreBadge = ({ score, total }) => {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const color = pct >= 80 ? 'text-green-600' : pct >= 50 ? 'text-yellow-600' : 'text-red-600';
  const bg = pct >= 80 ? 'bg-green-50 border-green-200' : pct >= 50 ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200';
  const label = pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good effort!' : 'Keep practicing!';
  return (
    <div className={`rounded-2xl border-2 p-6 text-center ${bg}`}>
      <p className={`text-5xl font-bold ${color}`}>{score}/{total}</p>
      <p className={`text-lg font-semibold mt-1 ${color}`}>{pct}%</p>
      <p className="text-gray-500 text-sm mt-1">{label}</p>
      <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
        <div
          className={`h-2 rounded-full transition-all duration-700 ${pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const QuizAttemptPage = () => {
  const { courseId, quizId } = useParams();
  const dispatch = useDispatch();
  const { quiz, attempt, loading, submitting, error } = useSelector((s) => s.quizzes);
  const [answers, setAnswers] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    dispatch(clearQuiz());
    dispatch(fetchQuizById(quizId));
    dispatch(fetchMyAttempt(quizId));
  }, [quizId, dispatch]);

  const handleSelect = (qi, oi) => {
    if (attempt) return;
    setAnswers((prev) => ({ ...prev, [qi]: oi }));
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    const unanswered = quiz.questions.findIndex((_, i) => answers[i] === undefined);
    if (unanswered !== -1) {
      setSubmitError(`Please answer question ${unanswered + 1} before submitting.`);
      return;
    }
    setSubmitError('');
    const answersArray = quiz.questions.map((_, i) => answers[i]);
    await dispatch(submitQuizAttempt({ quizId, answers: answersArray }));
  };

  if (loading && !quiz) {
    return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  }

  if (error && !quiz) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-red-500 mb-4">{error}</p>
        <Link to={`/student/courses/${courseId}/lessons`} className="btn-secondary">Back to Course</Link>
      </div>
    );
  }

  const displayQuestions = attempt ? attempt.questions : quiz?.questions ?? [];
  const isSubmitted = !!attempt;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to={`/student/courses/${courseId}/lessons`} className="text-sm text-blue-600 hover:underline">
            ← Back to Course
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">{quiz?.title}</h1>
          <p className="text-sm text-gray-500">{displayQuestions.length} question{displayQuestions.length !== 1 ? 's' : ''}</p>
        </div>
        {isSubmitted && (
          <div className="text-right">
            <p className="text-xs text-gray-400">Your score</p>
            <p className="text-2xl font-bold text-blue-600">{attempt.score}/{attempt.total}</p>
          </div>
        )}
      </div>

      {/* Score card (after submission) */}
      {isSubmitted && (
        <div className="mb-8">
          <ScoreBadge score={attempt.score} total={attempt.total} />
        </div>
      )}

      {/* Questions */}
      <div className="space-y-6">
        {displayQuestions.map((q, qi) => {
          const studentAnswer = isSubmitted ? attempt.answers[qi] : answers[qi];
          const correctAnswer = isSubmitted ? attempt.correctAnswers[qi] : null;

          return (
            <div key={qi} className="card p-5">
              <div className="flex items-start gap-3 mb-4">
                <span className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {qi + 1}
                </span>
                <p className="text-gray-900 font-medium leading-relaxed">{q.question}</p>
              </div>

              <div className="space-y-2 ml-10">
                {q.options.map((opt, oi) => {
                  let style = 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50 cursor-pointer';

                  if (isSubmitted) {
                    if (oi === correctAnswer) style = 'border-green-500 bg-green-50 cursor-default';
                    else if (oi === studentAnswer && oi !== correctAnswer) style = 'border-red-400 bg-red-50 cursor-default';
                    else style = 'border-gray-200 bg-gray-50 opacity-60 cursor-default';
                  } else if (answers[qi] === oi) {
                    style = 'border-blue-500 bg-blue-50 cursor-pointer';
                  }

                  return (
                    <label
                      key={oi}
                      onClick={() => handleSelect(qi, oi)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all select-none ${style}`}
                    >
                      <input
                        type="radio"
                        name={`q-${qi}`}
                        checked={isSubmitted ? oi === studentAnswer : answers[qi] === oi}
                        onChange={() => handleSelect(qi, oi)}
                        disabled={isSubmitted}
                        className="accent-blue-600 w-4 h-4 flex-shrink-0"
                      />
                      <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span className="text-sm text-gray-800 flex-1">{opt}</span>
                      {isSubmitted && oi === correctAnswer && (
                        <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                      {isSubmitted && oi === studentAnswer && oi !== correctAnswer && (
                        <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Submit button */}
      {!isSubmitted && (
        <div className="mt-8">
          {submitError && <p className="text-red-500 text-sm mb-3 text-center">{submitError}</p>}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-primary w-full py-3 text-base"
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
          <p className="text-xs text-gray-400 text-center mt-2">
            {Object.keys(answers).length}/{quiz?.questions?.length ?? 0} answered
          </p>
        </div>
      )}

      {isSubmitted && (
        <div className="mt-8 text-center">
          <Link to={`/student/courses/${courseId}/lessons`} className="btn-primary py-3 px-8">
            Back to Course
          </Link>
        </div>
      )}
    </div>
  );
};

export default QuizAttemptPage;
