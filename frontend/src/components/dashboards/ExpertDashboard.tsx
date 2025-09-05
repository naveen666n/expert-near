import React from 'react';
import { User } from '../../types/user';

interface ExpertDashboardProps {
  user: User | null;
  onLogout: () => void;
}

const ExpertDashboard: React.FC<ExpertDashboardProps> = ({ user, onLogout }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <div className="max-w-7xl mx-auto p-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-white text-3xl">👨‍🔧</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome, {user?.firstName}!
          </h1>
          <p className="text-xl text-gray-600 mb-8">Expert Dashboard Coming Soon</p>
          <p className="text-gray-500 mb-8">
            Manage your services, track bookings, and grow your business on Expert Near.
          </p>
          <button
            onClick={onLogout}
            className="bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-3 px-8 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpertDashboard;