import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCourseAnnouncements, createAnnouncement, deleteAnnouncement } from '../../store/slices/announcementSlice';
import { fetchCourse } from '../../store/slices/courseSlice';
import Spinner from '../../components/common/Spinner';
import Toast from '../../components/common/Toast';

const ManageAnnouncementsPage = () => {
  const { courseId } = useParams();
  const dispatch = useDispatch();
  const { announcements, loading, submitting, error } = useSelector((s) => s.announcements);
  const { course } = useSelector((s) => s.courses);
  const [toast, setToast] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    dispatch(fetchCourseAnnouncements(courseId));
    dispatch(fetchCourse(courseId));
  }, [courseId, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const result = await dispatch(createAnnouncement({ courseId, title: title.trim(), body: body.trim() }));
    if (createAnnouncement.fulfilled.match(result)) {
      setTitle('');
      setBody('');
      setShowForm(false);
      setToast({ msg: 'Announcement posted', type: 'success' });
    } else {
      setToast({ msg: result.payload, type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    const result = await dispatch(deleteAnnouncement(id));
    if (deleteAnnouncement.fulfilled.match(result)) setToast({ msg: 'Announcement deleted', type: 'success' });
    else setToast({ msg: result.payload, type: 'error' });
  };

  const formatDate = (d) => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : '+ New Announcement'}
        </button>
      </div>

      <div className="flex items-center gap-4 mb-6">
        {course && (
          <p className="text-gray-500 text-sm">
            Course: <span className="font-medium text-gray-700">{course.title}</span>
          </p>
        )}
        <Link to={`/instructor/courses/${courseId}/lessons`} className="text-sm text-blue-600 hover:underline ml-auto">
          ← Back to Lessons
        </Link>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card p-5 mb-6 space-y-4">
          <h2 className="font-semibold text-gray-900">New Announcement</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Week 2 materials are live"
              className="input w-full"
              maxLength={120}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your announcement here..."
              rows={4}
              className="input w-full resize-none"
              maxLength={1000}
              required
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{body.length}/1000</p>
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end">
            <button type="submit" disabled={submitting || !title.trim() || !body.trim()} className="btn-primary">
              {submitting ? 'Posting...' : 'Post Announcement'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-12"><Spinner /></div>
      ) : announcements.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-purple-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
          </div>
          <p className="text-gray-500 mb-4">No announcements yet.</p>
          <button onClick={() => setShowForm(true)} className="btn-primary">Post First Announcement</button>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div key={a._id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0" />
                    <h3 className="font-semibold text-gray-900 truncate">{a.title}</h3>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">{formatDate(a.createdAt)}</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{a.body}</p>
                </div>
                <button
                  onClick={() => handleDelete(a._id)}
                  className="text-xs text-red-400 hover:text-red-600 flex-shrink-0"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageAnnouncementsPage;
