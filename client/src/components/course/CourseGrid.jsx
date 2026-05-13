import CourseCard from './CourseCard';

const CourseGrid = ({ courses }) => {
  if (!courses.length) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-lg">No courses found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {courses.map((course) => (
        <CourseCard key={course._id} course={course} />
      ))}
    </div>
  );
};

export default CourseGrid;
