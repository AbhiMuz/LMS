import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchQuizzesByCourse, createQuiz, updateQuiz } from '../../store/slices/quizSlice';
import Toast from '../../components/common/Toast';
import Spinner from '../../components/common/Spinner';

const blankQuestion = () => ({ question: '', options: ['', '', '', ''], correctAnswer: 0 });

const QuizFormPage = () => {
  const { courseId, quizId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isEdit = !!quizId;

  const { quizzes, loading } = useSelector((s) => s.quizzes);
  const editQuiz = isEdit ? quizzes.find((q) => q._id === quizId) : null;

  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([blankQuestion()]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (isEdit && quizzes.length === 0) {
      dispatch(fetchQuizzesByCourse(courseId));
    }
  }, [isEdit, quizzes.length, courseId, dispatch]);

  useEffect(() => {
    if (editQuiz) {
      setTitle(editQuiz.title);
      setQuestions(editQuiz.questions.map((q) => ({
        question: q.question,
        options: [...q.options],
        correctAnswer: q.correctAnswer,
      })));
    }
  }, [editQuiz]);

  const updateQuestion = (qi, field, value) => {
    setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, [field]: value } : q)));
  };

  const updateOption = (qi, oi, value) => {
    setQuestions((qs) =>
      qs.map((q, i) =>
        i === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? value : o)) } : q
      )
    );
  };

  const addQuestion = () => setQuestions((qs) => [...qs, blankQuestion()]);

  const removeQuestion = (qi) => {
    if (questions.length === 1) return;
    setQuestions((qs) => qs.filter((_, i) => i !== qi));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) return setToast({ msg: `Question ${i + 1} text is required`, type: 'error' });
      if (q.options.some((o) => !o.trim())) return setToast({ msg: `All options in question ${i + 1} must be filled`, type: 'error' });
    }

    setSaving(true);
    const data = { courseId, title, questions };
    const result = isEdit
      ? await dispatch(updateQuiz({ id: quizId, data }))
      : await dispatch(createQuiz(data));
    setSaving(false);

    if ((isEdit ? updateQuiz : createQuiz).fulfilled.match(result)) {
      navigate(`/instructor/courses/${courseId}/quizzes`);
    } else {
      setToast({ msg: result.payload || 'Save failed', type: 'error' });
    }
  };

  if (isEdit && loading && !editQuiz) {
    return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Quiz' : 'Create Quiz'}</h1>
        <button onClick={() => navigate(`/instructor/courses/${courseId}/quizzes`)} className="text-sm text-gray-500 hover:text-gray-700">
          ← Back to Quizzes
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Quiz Title */}
        <div className="card p-5">
          <label className="block text-sm font-medium text-gray-700 mb-1">Quiz Title *</label>
          <input
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Chapter 1 Assessment"
            required
          />
        </div>

        {/* Questions */}
        {questions.map((q, qi) => (
          <div key={qi} className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">Question {qi + 1}</span>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuestion(qi)}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Remove
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Question Text *</label>
              <textarea
                className="input-field"
                rows={2}
                value={q.question}
                onChange={(e) => updateQuestion(qi, 'question', e.target.value)}
                placeholder="Enter your question here..."
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-gray-600">Options — select the correct answer</label>
              {q.options.map((opt, oi) => (
                <div key={oi} className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                  q.correctAnswer === oi ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-white'
                }`}>
                  <input
                    type="radio"
                    name={`correct-${qi}`}
                    checked={q.correctAnswer === oi}
                    onChange={() => updateQuestion(qi, 'correctAnswer', oi)}
                    className="accent-green-500 flex-shrink-0 w-4 h-4"
                  />
                  <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold flex items-center justify-center flex-shrink-0">
                    {String.fromCharCode(65 + oi)}
                  </span>
                  <input
                    className="flex-1 bg-transparent border-none outline-none text-sm text-gray-800 placeholder-gray-400"
                    value={opt}
                    onChange={(e) => updateOption(qi, oi, e.target.value)}
                    placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                    required
                  />
                  {q.correctAnswer === oi && (
                    <span className="text-xs text-green-600 font-medium flex-shrink-0">Correct</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Add Question */}
        <button
          type="button"
          onClick={addQuestion}
          className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors text-sm font-medium"
        >
          + Add Question
        </button>

        {/* Actions */}
        <div className="flex gap-3">
          <button type="submit" className="btn-primary flex-1 py-2.5" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Update Quiz' : 'Create Quiz'}
          </button>
          <button
            type="button"
            onClick={() => navigate(`/instructor/courses/${courseId}/quizzes`)}
            className="btn-secondary flex-1 py-2.5"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default QuizFormPage;
