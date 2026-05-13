import { Link } from 'react-router-dom';
import StarRating from '../common/StarRating';

const levelColors = {
  Beginner: 'bg-green-100 text-green-700',
  Intermediate: 'bg-yellow-100 text-yellow-700',
  Advanced: 'bg-red-100 text-red-700',
};

const CourseCard = ({ course }) => (
  <Link to={`/courses/${course._id}`} className="card flex flex-col hover:shadow-md transition-shadow">
    <img
      src={course.thumbnail || 'https://placehold.co/400x225/e2e8f0/94a3b8?text=Course'}
      alt={course.title}
      className="w-full h-40 object-cover rounded-t-xl"
    />
    <div className="p-4 flex flex-col flex-1">
      <div className="flex items-center gap-2 mb-2">
        <span className={`badge ${levelColors[course.level] || 'bg-gray-100 text-gray-600'}`}>
          {course.level}
        </span>
        <span className="badge bg-blue-50 text-blue-600">{course.category}</span>
      </div>
      <h3 className="font-semibold text-gray-900 line-clamp-2 mb-1">{course.title}</h3>
      <p className="text-sm text-gray-500 mb-2">by {course.instructor?.name || 'Instructor'}</p>
      {course.totalReviews > 0 && (
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-sm font-semibold text-yellow-500">{course.averageRating?.toFixed(1)}</span>
          <StarRating value={Math.round(course.averageRating || 0)} size="sm" />
          <span className="text-xs text-gray-400">({course.totalReviews})</span>
        </div>
      )}
      <div className="mt-auto flex items-center justify-between">
        <span className="text-lg font-bold text-gray-900">
          {course.price === 0 ? 'Free' : `$${course.price}`}
        </span>
      </div>
    </div>
  </Link>
);

export default CourseCard;
