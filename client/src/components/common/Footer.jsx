import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-gray-800 text-gray-300 mt-auto">
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-white text-lg font-bold mb-2">LearnHub</h3>
          <p className="text-sm text-gray-400">Empowering learners worldwide with quality education.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-2">Explore</h4>
          <ul className="space-y-1 text-sm">
            <li><Link to="/courses" className="hover:text-white transition-colors">All Courses</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Become an Instructor</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-2">Account</h4>
          <ul className="space-y-1 text-sm">
            <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-700 mt-8 pt-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} LearnHub. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
