const CATEGORIES = ['Web Development', 'Data Science', 'Mobile Development', 'Design', 'Business', 'Marketing', 'Photography', 'Music'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const CourseFilters = ({ filters, onChange }) => {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="card p-4 space-y-5">
      <h3 className="font-semibold text-gray-900">Filters</h3>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
        <select
          className="input-field"
          value={filters.category}
          onChange={(e) => update('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="level" value="" checked={!filters.level} onChange={() => update('level', '')} />
            <span className="text-sm">All Levels</span>
          </label>
          {LEVELS.map((l) => (
            <label key={l} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="level" value={l} checked={filters.level === l} onChange={() => update('level', l)} />
              <span className="text-sm">{l}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Max Price</label>
        <select
          className="input-field"
          value={filters.maxPrice}
          onChange={(e) => update('maxPrice', e.target.value)}
        >
          <option value="">Any Price</option>
          <option value="0">Free</option>
          <option value="20">Under $20</option>
          <option value="50">Under $50</option>
          <option value="100">Under $100</option>
        </select>
      </div>

      <button
        onClick={() => onChange({ category: '', level: '', maxPrice: '', search: filters.search })}
        className="btn-secondary w-full text-sm"
      >
        Clear Filters
      </button>
    </div>
  );
};

export default CourseFilters;
