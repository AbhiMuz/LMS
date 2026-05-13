import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import useAuth from '../../hooks/useAuth';
import { saveOnboarding } from '../../store/slices/authSlice';

const CATEGORIES = [
  'Web Development', 'Data Science', 'Mobile Development',
  'Design', 'Business', 'Marketing', 'Photography', 'Music',
];

const steps = [
  {
    key: 'learningGoal',
    question: "What's your primary learning goal?",
    type: 'single',
    options: ['Get a job', 'Upskill at work', 'Personal interest', 'Academic'],
  },
  {
    key: 'interests',
    question: 'Which topics interest you?',
    subtitle: 'Select all that apply',
    type: 'multi',
    options: CATEGORIES,
  },
  {
    key: 'experienceLevel',
    question: "What's your current experience level?",
    type: 'single',
    options: ['Beginner', 'Intermediate', 'Advanced'],
  },
  {
    key: 'weeklyHours',
    question: 'How many hours per week can you dedicate?',
    type: 'single',
    options: ['Less than 2 hours', '2–5 hours', '5–10 hours', 'More than 10 hours'],
  },
  {
    key: 'budgetPreference',
    question: "What's your budget preference?",
    type: 'single',
    options: [
      { label: 'Free only', value: 'free' },
      { label: 'Under $50', value: 'under50' },
      { label: 'No limit', value: 'any' },
    ],
  },
];

const OnboardingPage = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState({
    learningGoal: '',
    interests: [],
    experienceLevel: '',
    weeklyHours: '',
    budgetPreference: '',
  });

  useEffect(() => {
    if (user?.onboardingCompleted) navigate('/student/dashboard');
  }, [user, navigate]);

  const current = steps[step];

  const getValue = (opt) => (typeof opt === 'object' ? opt.value : opt);
  const getLabel = (opt) => (typeof opt === 'object' ? opt.label : opt);

  const handleSingle = (val) => setAnswers((prev) => ({ ...prev, [current.key]: val }));

  const handleMulti = (val) => {
    setAnswers((prev) => {
      const list = prev.interests;
      return {
        ...prev,
        interests: list.includes(val) ? list.filter((v) => v !== val) : [...list, val],
      };
    });
  };

  const canProceed = () => {
    if (current.type === 'multi') return answers.interests.length > 0;
    return answers[current.key] !== '';
  };

  const handleNext = () => {
    if (step < steps.length - 1) setStep((s) => s + 1);
  };

  const handleFinish = async () => {
    setSubmitting(true);
    await dispatch(saveOnboarding(answers));
    navigate('/student/dashboard');
  };

  const progress = ((step + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="card p-8 w-full max-w-lg">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-500">Step {step + 1} of {steps.length}</span>
            <span className="text-sm font-medium text-blue-600">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <h2 className="text-xl font-bold text-gray-900 mb-1">{current.question}</h2>
        {current.subtitle && (
          <p className="text-sm text-gray-500 mb-5">{current.subtitle}</p>
        )}
        {!current.subtitle && <div className="mb-5" />}

        {/* Options */}
        <div className={current.type === 'multi' ? 'flex flex-wrap gap-2' : 'space-y-2'}>
          {current.options.map((opt) => {
            const value = getValue(opt);
            const label = getLabel(opt);
            const selected = current.type === 'multi'
              ? answers.interests.includes(value)
              : answers[current.key] === value;

            return (
              <button
                key={value}
                type="button"
                onClick={() => current.type === 'multi' ? handleMulti(value) : handleSingle(value)}
                className={`
                  ${current.type === 'multi'
                    ? `px-4 py-2 rounded-full border text-sm font-medium transition-colors
                       ${selected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'}`
                    : `w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors
                       ${selected
                        ? 'bg-blue-50 border-blue-600 text-blue-700'
                        : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400'}`
                  }
                `}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
            className="text-sm text-gray-500 hover:text-gray-700 disabled:opacity-0 disabled:pointer-events-none"
          >
            ← Back
          </button>

          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={!canProceed()}
              className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={!canProceed() || submitting}
              className="btn-primary px-6 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Saving...' : 'Finish'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
