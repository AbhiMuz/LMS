import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLessons, fetchLesson } from '../../store/slices/lessonSlice';
import { fetchMyEnrollments, markLessonComplete } from '../../store/slices/enrollmentSlice';
import { fetchQuizzesByCourse } from '../../store/slices/quizSlice';
import { fetchCourseAnnouncements } from '../../store/slices/announcementSlice';
import LessonPlayer from '../../components/lesson/LessonPlayer';
import LessonSidebar from '../../components/lesson/LessonSidebar';
import Spinner from '../../components/common/Spinner';

const LessonViewPage = () => {
  const { courseId, lessonId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { lessons, lesson, loading } = useSelector((s) => s.lessons);
  const { enrolledCourses } = useSelector((s) => s.enrollments);
  const { quizzes } = useSelector((s) => s.quizzes);
  const { announcements } = useSelector((s) => s.announcements);
  const [marking, setMarking] = useState(false);

  const enrollment = enrolledCourses.find(
    (e) => String(e.course?._id || e.course) === String(courseId)
  );
  const completedLessons = enrollment?.completedLessons || [];
  const isCompleted = completedLessons.includes(lessonId);

  useEffect(() => {
    dispatch(fetchLessons(courseId));
    dispatch(fetchMyEnrollments());
    dispatch(fetchQuizzesByCourse(courseId));
    dispatch(fetchCourseAnnouncements(courseId));
  }, [courseId, dispatch]);

  useEffect(() => {
    if (lessonId) {
      dispatch(fetchLesson({ courseId, lessonId }));
    } else if (lessons.length > 0) {
      navigate(`/student/courses/${courseId}/lessons/${lessons[0]._id}`, { replace: true });
    }
  }, [lessonId, lessons, courseId, dispatch, navigate]);

  const handleMarkComplete = async () => {
    setMarking(true);
    await dispatch(markLessonComplete({ courseId, lessonId }));
    setMarking(false);
  };

  const currentIndex = lessons.findIndex((l) => l._id === lessonId);
  const nextLesson = lessons[currentIndex + 1];
  const prevLesson = lessons[currentIndex - 1];

  if (!lessonId && lessons.length > 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Video + Content */}
        <div className="flex-1 min-w-0">
          {loading && !lesson ? (
            <div className="aspect-video bg-gray-100 rounded-xl flex items-center justify-center">
              <Spinner size="lg" />
            </div>
          ) : lesson ? (
            <>
              <h1 className="text-xl font-bold text-gray-900 mb-4">{lesson.title}</h1>
              <LessonPlayer key={lesson._id} lesson={lesson} />

              {/* Navigation + Complete */}
              <div className="flex items-center justify-between mt-6 flex-wrap gap-3">
                <div className="flex gap-2">
                  {prevLesson && (
                    <button
                      onClick={() => navigate(`/student/courses/${courseId}/lessons/${prevLesson._id}`)}
                      className="btn-secondary"
                    >
                      ← Previous
                    </button>
                  )}
                  {nextLesson && (
                    <button
                      onClick={() => navigate(`/student/courses/${courseId}/lessons/${nextLesson._id}`)}
                      className="btn-primary"
                    >
                      Next →
                    </button>
                  )}
                </div>

                {isCompleted ? (
                  <span className="flex items-center gap-2 text-green-600 font-medium text-sm">
                    <span className="w-5 h-5 bg-green-500 text-white rounded-full flex items-center justify-center text-xs">✓</span>
                    Completed
                  </span>
                ) : (
                  <button onClick={handleMarkComplete} disabled={marking} className="btn-primary">
                    {marking ? 'Saving...' : 'Mark as Complete'}
                  </button>
                )}
              </div>

              {enrollment && (
                <div className="mt-4 text-sm text-gray-500">
                  Course progress: <span className="font-semibold text-blue-600">{enrollment.progress}%</span>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16 text-gray-500">Lesson not found.</div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-72 flex-shrink-0">
          <LessonSidebar lessons={lessons} completedLessons={completedLessons} courseId={courseId} quizzes={quizzes} announcements={announcements} />
        </div>
      </div>
    </div>
  );
};

export default LessonViewPage;
