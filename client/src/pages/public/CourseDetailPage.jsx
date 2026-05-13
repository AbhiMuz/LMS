import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCourse } from '../../store/slices/courseSlice';
import { enroll } from '../../store/slices/enrollmentSlice';
import { fetchCourseReviews, submitReview, deleteReview } from '../../store/slices/reviewSlice';
import useAuth from '../../hooks/useAuth';
import Spinner from '../../components/common/Spinner';
import Toast from '../../components/common/Toast';
import StarRating from '../../components/common/StarRating';

const levelColors = { Beginner: 'bg-green-100 text-green-700', Intermediate: 'bg-yellow-100 text-yellow-700', Advanced: 'bg-red-100 text-red-700' };

const ReviewForm = ({ courseId, existingReview, onSubmitted }) => {
  const dispatch = useDispatch();
  const { submitting, error } = useSelector((s) => s.reviews);
  const [rating, setRating] = useState(existingReview?.rating || 0);
  const [comment, setComment] = useState(existingReview?.comment || '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return;
    const result = await dispatch(submitReview({ courseId, rating, comment }));
    if (submitReview.fulfilled.match(result)) onSubmitted();
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 rounded-xl p-4 space-y-3">
      <p className="text-sm font-medium text-gray-700">{existingReview ? 'Edit your review' : 'Write a review'}</p>
      <div className="flex items-center gap-2">
        <StarRating value={rating} onChange={setRating} size="lg" />
        {rating > 0 && <span className="text-sm text-gray-500">{['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}</span>}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience (optional)"
        rows={3}
        maxLength={500}
        className="input w-full resize-none text-sm"
      />
      {error && <p className="text-red-500 text-xs">{error}</p>}
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{comment.length}/500</span>
        <button type="submit" disabled={!rating || submitting} className="btn-primary text-sm">
          {submitting ? 'Saving...' : existingReview ? 'Update Review' : 'Submit Review'}
        </button>
      </div>
    </form>
  );
};

const ReviewCard = ({ review, currentUserId, onDelete }) => {
  const initials = review.student?.name?.charAt(0)?.toUpperCase() || '?';
  const date = new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const isOwn = String(review.student?._id) === String(currentUserId);

  return (
    <div className="py-4 border-b border-gray-100 last:border-0">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 font-semibold flex items-center justify-center flex-shrink-0 text-sm">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-medium text-gray-900 text-sm">{review.student?.name}</span>
              <span className="text-gray-400 text-xs ml-2">{date}</span>
            </div>
            {isOwn && (
              <button onClick={() => onDelete(review._id)} className="text-xs text-red-400 hover:text-red-600">Remove</button>
            )}
          </div>
          <StarRating value={review.rating} size="sm" />
          {review.comment && <p className="text-sm text-gray-600 mt-1">{review.comment}</p>}
        </div>
      </div>
    </div>
  );
};

const CourseDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { course, loading, error } = useSelector((s) => s.courses);
  const { enrolledCourses } = useSelector((s) => s.enrollments);
  const { reviews, loading: reviewsLoading } = useSelector((s) => s.reviews);
  const { user } = useAuth();
  const [toast, setToast] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  useEffect(() => {
    dispatch(fetchCourse(id));
    dispatch(fetchCourseReviews(id));
  }, [id, dispatch]);

  const isEnrolled = enrolledCourses.some(
    (e) => String(e.course?._id || e.course) === String(id)
  );

  const myReview = reviews.find((r) => String(r.student?._id) === String(user?._id));

  const handleEnroll = async () => {
    if (!user) return navigate('/login');
    if (user.role !== 'student') return setToast({ msg: 'Only students can enroll', type: 'error' });
    setEnrolling(true);
    const result = await dispatch(enroll(id));
    setEnrolling(false);
    if (enroll.fulfilled.match(result)) {
      setToast({ msg: 'Enrolled successfully!', type: 'success' });
      setTimeout(() => navigate(`/student/courses/${id}/lessons`), 1500);
    } else {
      setToast({ msg: result.payload, type: 'error' });
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Remove your review?')) return;
    await dispatch(deleteReview(reviewId));
    setShowReviewForm(false);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  if (!course) return <div className="text-center py-20 text-gray-500">Course not found.</div>;

  const avgRating = course.averageRating || 0;
  const totalReviews = course.totalReviews || 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`badge ${levelColors[course.level] || 'bg-gray-100 text-gray-600'}`}>{course.level}</span>
              <span className="badge bg-blue-50 text-blue-600">{course.category}</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-3">{course.title}</h1>
            <p className="text-gray-600 mb-4">{course.description}</p>

            {/* Rating summary inline */}
            {totalReviews > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg font-bold text-yellow-500">{avgRating.toFixed(1)}</span>
                <StarRating value={Math.round(avgRating)} size="sm" />
                <span className="text-sm text-gray-500">({totalReviews} review{totalReviews !== 1 ? 's' : ''})</span>
              </div>
            )}

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                {course.instructor?.name?.charAt(0) || 'I'}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{course.instructor?.name}</p>
                <p className="text-xs text-gray-500">Instructor</p>
              </div>
            </div>
          </div>

          {/* Syllabus */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Course Content</h2>
            {course.lessons?.length ? (
              <ul className="space-y-2">
                {course.lessons.map((lesson, i) => (
                  <li key={lesson._id} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs flex items-center justify-center font-medium flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-gray-800 text-sm">{lesson.title}</span>
                    {lesson.duration > 0 && (
                      <span className="ml-auto text-xs text-gray-400">{Math.round(lesson.duration / 60)}m</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">No lessons added yet.</p>
            )}
          </div>

          {/* Reviews Section */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Student Reviews</h2>
                {totalReviews > 0 && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-3xl font-bold text-gray-900">{avgRating.toFixed(1)}</span>
                    <div>
                      <StarRating value={Math.round(avgRating)} size="md" />
                      <p className="text-xs text-gray-500 mt-0.5">{totalReviews} review{totalReviews !== 1 ? 's' : ''}</p>
                    </div>
                  </div>
                )}
              </div>
              {isEnrolled && user?.role === 'student' && (
                <button
                  onClick={() => setShowReviewForm((v) => !v)}
                  className="btn-secondary text-sm"
                >
                  {myReview ? 'Edit Review' : '+ Write Review'}
                </button>
              )}
            </div>

            {showReviewForm && isEnrolled && (
              <div className="mb-4">
                <ReviewForm
                  courseId={id}
                  existingReview={myReview}
                  onSubmitted={() => setShowReviewForm(false)}
                />
              </div>
            )}

            {reviewsLoading ? (
              <div className="py-6 flex justify-center"><Spinner /></div>
            ) : reviews.length === 0 ? (
              <p className="text-gray-400 text-sm py-4 text-center">No reviews yet. Be the first to review!</p>
            ) : (
              <div>
                {reviews.map((review) => (
                  <ReviewCard
                    key={review._id}
                    review={review}
                    currentUserId={user?._id}
                    onDelete={handleDeleteReview}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-20">
            <img
              src={course.thumbnail || 'https://placehold.co/400x225/e2e8f0/94a3b8?text=Course'}
              alt={course.title}
              className="w-full h-48 object-cover rounded-lg mb-4"
            />
            <p className="text-3xl font-bold text-gray-900 mb-4">
              {course.price === 0 ? 'Free' : `$${course.price}`}
            </p>

            {isEnrolled ? (
              <Link
                to={`/student/courses/${id}/lessons`}
                className="btn-primary w-full text-center block py-3"
              >
                Go to Course
              </Link>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="btn-primary w-full py-3"
              >
                {enrolling ? 'Enrolling...' : 'Enroll Now'}
              </button>
            )}

            <div className="mt-4 space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <span>📚</span>
                <span>{course.lessons?.length || 0} lessons</span>
              </div>
              <div className="flex items-center gap-2">
                <span>📊</span>
                <span>{course.level}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>🏷️</span>
                <span>{course.category}</span>
              </div>
              {totalReviews > 0 && (
                <div className="flex items-center gap-2">
                  <span>⭐</span>
                  <span>{avgRating.toFixed(1)} rating ({totalReviews} reviews)</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
