import React from 'react';

interface ExpertAuthProps {
  onSuccess: () => void;
}

const ExpertAuth: React.FC<ExpertAuthProps> = ({ onSuccess }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-white text-2xl">👨‍🔧</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Expert Registration</h1>
        <p className="text-gray-600 mb-8">Coming soon! Expert authentication will be available shortly.</p>
        <button
          onClick={() => window.location.href = '/'}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-3 px-6 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default ExpertAuth;