import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCurrentUser } from '../hooks/useAuth';

export const DashboardPage = () => {
  const { logout } = useAuth();
  const { data: user } = useCurrentUser();

  return (
    <div className="min-h-screen bg-black relative z-10">
      <nav className="bg-black shadow-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link to="/dashboard" className="text-xl font-semibold text-yellow-400">
                Notes App
              </Link>
              <div className="flex items-center space-x-2 text-sm">
                <span className="text-yellow-400 font-medium">Dashboard</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/profile"
                className="text-gray-300 hover:text-yellow-400 transition-colors flex items-center space-x-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-sm">
                  {user?.firstName || user?.username}
                </span>
              </Link>
              <button
                onClick={logout}
                className="bg-yellow-400 text-black px-4 py-2 rounded-md hover:bg-yellow-500 transition-colors font-medium border-2 border-yellow-600"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <h2 className="text-4xl font-bold text-yellow-400 mb-4 tracking-tight">Dashboard</h2>
          <p className="text-gray-300 mb-12 text-lg">
            Welcome to your personal notes management system.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <motion.div
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl shadow-xl p-6 hover:shadow-2xl transition-all backdrop-blur-sm"
              style={{ 
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
              }}
            >
              <div className="text-5xl mb-4">📝</div>
              <h3 className="text-xl font-bold text-yellow-400 mb-2">Notes</h3>
              <p className="text-gray-300 mb-6 text-sm leading-relaxed">
                Create, organize, and manage your notes with tags, colors, and more.
              </p>
              <Link
                to="/notes"
                className="inline-block bg-gradient-to-r from-yellow-400 to-yellow-500 text-black px-6 py-2.5 rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition-all font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105"
              >
                Go to Notes
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl shadow-xl p-6 hover:shadow-2xl transition-all backdrop-blur-sm"
              style={{ 
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
              }}
            >
              <div className="text-5xl mb-4">🏷️</div>
              <h3 className="text-xl font-bold text-yellow-400 mb-2">Tags</h3>
              <p className="text-gray-300 mb-6 text-sm leading-relaxed">
                Organize your notes with custom tags for easy filtering and searching.
              </p>
              <Link
                to="/notes"
                className="inline-block bg-gradient-to-r from-yellow-400 to-yellow-500 text-black px-6 py-2.5 rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition-all font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105"
              >
                Manage Tags
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -5, scale: 1.02 }}
              className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl shadow-xl p-6 hover:shadow-2xl transition-all backdrop-blur-sm"
              style={{ 
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
              }}
            >
              <div className="text-5xl mb-4">🎨</div>
              <h3 className="text-xl font-bold text-yellow-400 mb-2">Colors</h3>
              <p className="text-gray-300 mb-6 text-sm leading-relaxed">
                Personalize your notes with different colors for visual organization.
              </p>
              <Link
                to="/notes"
                className="inline-block bg-gradient-to-r from-yellow-400 to-yellow-500 text-black px-6 py-2.5 rounded-lg hover:from-yellow-500 hover:to-yellow-600 transition-all font-semibold shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105"
              >
                Customize
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
