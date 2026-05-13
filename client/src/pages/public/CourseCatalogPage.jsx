import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchCourses, setFilters } from '../../store/slices/courseSlice';
import CourseGrid from '../../components/course/CourseGrid';
import CourseFilters from '../../components/course/CourseFilters';
import SearchBar from '../../components/course/SearchBar';
import Spinner from '../../components/common/Spinner';

const CourseCatalogPage = () => {
  const dispatch = useDispatch();
  const { courses, loading, total, totalPages, currentPage, filters } = useSelector((s) => s.courses);
  const [searchParams, setSearchParams] = useSearchParams();
  const [localFilters, setLocalFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    level: '',
    maxPrice: '',
  });

  useEffect(() => {
    const params = {};
    if (localFilters.search) params.search = localFilters.search;
    if (localFilters.category) params.category = localFilters.category;
    if (localFilters.level) params.level = localFilters.level;
    if (localFilters.maxPrice) params.maxPrice = localFilters.maxPrice;
    dispatch(fetchCourses(params));
  }, [localFilters, dispatch]);

  const handleSearch = (val) => setLocalFilters((f) => ({ ...f, search: val }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">All Courses</h1>
        <p className="text-gray-500">{total} course{total !== 1 ? 's' : ''} available</p>
      </div>

      <div className="mb-6">
        <SearchBar onSearch={handleSearch} initialValue={localFilters.search} />
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <aside className="w-full md:w-64 flex-shrink-0">
          <CourseFilters filters={localFilters} onChange={setLocalFilters} />
        </aside>

        <main className="flex-1">
          {loading ? (
            <div className="py-16"><Spinner /></div>
          ) : (
            <>
              <CourseGrid courses={courses} />
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => dispatch(fetchCourses({ ...localFilters, page }))}
                      className={`w-9 h-9 rounded-lg font-medium text-sm ${
                        page === currentPage ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default CourseCatalogPage;
