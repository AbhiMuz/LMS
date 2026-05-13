import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar';

const EnrolledCourseRow = ({ enrollment }) => {
  const course = enrollment.course;

  return (
    <div className="card p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
      <img
        src={course.thumbnail || 'https://placehold.co/80x60/e2e8f0/94a3b8?text=Course'}
        alt={course.title}
        className="w-full sm:w-20 h-14 object-cover rounded-lg flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-gray-900 truncate">{course.title}</h4>
        <p className="text-sm text-gray-500">{course.category} · {course.level}</p>
        <div className="mt-2">
          <ProgressBar percent={enrollment.progress} />
        </div>
      </div>
      <Link
        to={`/student/courses/${course._id}/lessons`}
        className="btn-primary text-sm py-1.5 whitespace-nowrap"
      >
        {enrollment.progress === 100 ? 'Review' : 'Continue'}
      </Link>
    </div>
  );
};

export default EnrolledCourseRow;
