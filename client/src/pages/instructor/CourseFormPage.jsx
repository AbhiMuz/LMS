import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createCourse, updateCourse, fetchCourse } from '../../store/slices/courseSlice';
import api from '../../api/axiosInstance';
import Toast from '../../components/common/Toast';
import Spinner from '../../components/common/Spinner';

const CATEGORIES = ['Web Development', 'Data Science', 'Mobile Development', 'Design', 'Business', 'Marketing', 'Photography', 'Music'];

const defaultForm = { title: '', description: '', thumbnail: '', category: '', level: 'Beginner', price: 0, tags: '' };

const CourseFormPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { course, loading } = useSelector((s) => s.courses);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) dispatch(fetchCourse(id));
  }, [id, isEdit, dispatch]);

  useEffect(() => {
    if (isEdit && course && course._id === id) {
      setForm({
        title: course.title || '',
        description: course.description || '',
        thumbnail: course.thumbnail || '',
        category: course.category || '',
        level: course.level || 'Beginner',
        price: course.price ?? 0,
        tags: course.tags?.join(', ') || '',
      });
    }
  }, [course, id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleThumbnailChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((f) => ({ ...f, thumbnail: res.data.url }));
    } catch (err) {
      setToast({ msg: err.response?.data?.message || 'Image upload failed', type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const data = { ...form, price: Number(form.price), tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean) };
    const result = isEdit
      ? await dispatch(updateCourse({ id, data }))
      : await dispatch(createCourse(data));
    setSaving(false);

    if ((isEdit ? updateCourse : createCourse).fulfilled.match(result)) {
      navigate('/instructor/courses');
    } else {
      setToast({ msg: result.payload, type: 'error' });
    }
  };

  if (isEdit && loading && !course) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <h1 className="text-2xl font-bold text-gray-900 mb-6">{isEdit ? 'Edit Course' : 'Create New Course'}</h1>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Course Title *</label>
          <input name="title" className="input-field" value={form.title} onChange={handleChange} required placeholder="e.g. Complete Web Development Bootcamp" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
          <textarea name="description" className="input-field" rows={4} value={form.description} onChange={handleChange} required placeholder="What will students learn?" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Course Thumbnail</label>
          <label className={`flex items-center gap-4 w-full border-2 border-dashed rounded-lg px-4 py-4 cursor-pointer transition-colors ${uploading ? 'border-blue-300 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleThumbnailChange} disabled={uploading} />
            {form.thumbnail ? (
              <img src={form.thumbnail} alt="Thumbnail preview" className="w-24 h-16 object-cover rounded-lg shrink-0" />
            ) : (
              <div className="w-24 h-16 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            <div className="text-sm text-gray-500">
              {uploading ? (
                <span className="text-blue-600 font-medium">Uploading...</span>
              ) : form.thumbnail ? (
                <span className="text-green-600 font-medium">Click to change image</span>
              ) : (
                <span>Click to upload <span className="font-medium text-gray-700">JPG, PNG, or WebP</span></span>
              )}
            </div>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select name="category" className="input-field" value={form.category} onChange={handleChange} required>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Level *</label>
            <select name="level" className="input-field" value={form.level} onChange={handleChange}>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
          <input type="number" name="price" className="input-field" value={form.price} onChange={handleChange} min={0} step={0.01} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
          <input name="tags" className="input-field" value={form.tags} onChange={handleChange} placeholder="javascript, react, web" />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary flex-1 py-2.5" disabled={saving || uploading}>
            {saving ? 'Saving...' : isEdit ? 'Update Course' : 'Create Course'}
          </button>
          <button type="button" onClick={() => navigate('/instructor/courses')} className="btn-secondary flex-1 py-2.5">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseFormPage;
