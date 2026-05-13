import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createLesson, updateLesson, fetchLesson } from '../../store/slices/lessonSlice';
import api from '../../api/axiosInstance';
import Toast from '../../components/common/Toast';

const defaultForm = { title: '', videoUrl: '', fileType: 'embed', content: '', order: 1, duration: 0 };

const LessonFormPage = () => {
  const { id: courseId, lessonId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { lesson, lessons } = useSelector((s) => s.lessons);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const isEdit = !!lessonId;

  useEffect(() => {
    if (isEdit) dispatch(fetchLesson({ courseId, lessonId }));
    else setForm((f) => ({ ...f, order: lessons.length + 1 }));
  }, [isEdit, courseId, lessonId, dispatch, lessons.length]);

  useEffect(() => {
    if (isEdit && lesson && lesson._id === lessonId) {
      setForm({
        title: lesson.title || '',
        videoUrl: lesson.videoUrl || '',
        fileType: lesson.fileType || 'embed',
        content: lesson.content || '',
        order: lesson.order || 1,
        duration: lesson.duration || 0,
      });
      if (lesson.videoUrl && lesson.fileType !== 'embed') {
        const parts = lesson.videoUrl.split('/');
        setUploadedFileName(parts[parts.length - 1]);
      }
    }
  }, [lesson, lessonId, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setForm((f) => ({
        ...f,
        videoUrl: res.data.url,
        fileType: res.data.fileType,
        duration: res.data.duration || f.duration,
      }));
      setToast({ msg: 'File uploaded successfully', type: 'success' });
    } catch (err) {
      setToast({ msg: err.response?.data?.message || 'Upload failed', type: 'error' });
      setUploadedFileName('');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const data = { ...form, order: Number(form.order), duration: Number(form.duration) };
    const result = isEdit
      ? await dispatch(updateLesson({ courseId, lessonId, data }))
      : await dispatch(createLesson({ courseId, data }));
    setSaving(false);

    if ((isEdit ? updateLesson : createLesson).fulfilled.match(result)) {
      navigate(`/instructor/courses/${courseId}/lessons`);
    } else {
      setToast({ msg: result.payload, type: 'error' });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <h1 className="text-2xl font-bold text-gray-900 mb-6">{isEdit ? 'Edit Lesson' : 'Add Lesson'}</h1>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Lesson Title *</label>
          <input name="title" className="input-field" value={form.title} onChange={handleChange} required placeholder="e.g. Introduction to React Hooks" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Lesson File</label>
          <label className={`flex items-center justify-center gap-3 w-full border-2 border-dashed rounded-lg px-4 py-6 cursor-pointer transition-colors ${uploading ? 'border-blue-300 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}>
            <input type="file" accept="video/mp4,video/webm,application/pdf" className="hidden" onChange={handleFileChange} disabled={uploading} />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            <div className="text-sm text-center">
              {uploading ? (
                <span className="text-blue-600 font-medium">Uploading... {uploadProgress}%</span>
              ) : uploadedFileName ? (
                <span className="text-green-600 font-medium">{uploadedFileName}</span>
              ) : (
                <span className="text-gray-500">Click to upload <span className="font-medium text-gray-700">MP4, WebM, or PDF</span> (max 500 MB)</span>
              )}
            </div>
          </label>

          {uploading && (
            <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
            </div>
          )}

          {form.videoUrl && !uploading && form.fileType !== 'embed' && (
            <p className="text-xs text-green-600 mt-1">File ready — will be saved with this lesson.</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Lesson Content / Notes</label>
          <textarea name="content" className="input-field" rows={5} value={form.content} onChange={handleChange} placeholder="Add text content, notes, or markdown..." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
            <input type="number" name="order" className="input-field" value={form.order} onChange={handleChange} min={1} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (seconds)</label>
            <input type="number" name="duration" className="input-field" value={form.duration} onChange={handleChange} min={0} placeholder="e.g. 600 = 10 min" />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary flex-1 py-2.5" disabled={saving || uploading}>
            {saving ? 'Saving...' : isEdit ? 'Update Lesson' : 'Add Lesson'}
          </button>
          <button type="button" onClick={() => navigate(`/instructor/courses/${courseId}/lessons`)} className="btn-secondary flex-1 py-2.5">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default LessonFormPage;
