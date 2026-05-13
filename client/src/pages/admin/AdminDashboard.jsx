import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosInstance';
import StatCard from '../../components/dashboard/StatCard';
import Spinner from '../../components/common/Spinner';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then((res) => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

      {loading ? (
        <div className="py-12"><Spinner /></div>
      ) : stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Users" value={stats.totalUsers} icon="👤" color="blue" />
          <StatCard label="Total Courses" value={stats.totalCourses} icon="📚" color="purple" />
          <StatCard label="Published" value={stats.publishedCourses} icon="✅" color="green" />
          <StatCard label="Enrollments" value={stats.totalEnrollments} icon="🎓" color="orange" />
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/admin/users" className="card p-6 hover:shadow-md transition-shadow flex items-center gap-4">
          <span className="text-3xl">👥</span>
          <div>
            <h3 className="font-semibold text-gray-900">Manage Users</h3>
            <p className="text-sm text-gray-500">View, edit roles, and delete users</p>
          </div>
        </Link>
        <Link to="/admin/courses" className="card p-6 hover:shadow-md transition-shadow flex items-center gap-4">
          <span className="text-3xl">📖</span>
          <div>
            <h3 className="font-semibold text-gray-900">Manage Courses</h3>
            <p className="text-sm text-gray-500">View all courses and toggle visibility</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default AdminDashboard;
