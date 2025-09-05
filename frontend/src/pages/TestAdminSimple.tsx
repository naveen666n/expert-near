import React from 'react';

const TestAdminSimple: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🚀 Admin Dashboard Test
          </h1>
          <p className="text-gray-600 mb-6">
            This is a test page to verify Tailwind CSS is working properly.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Test Card 1</h3>
              <p className="text-blue-700">This card should have blue styling</p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-900 mb-2">Test Card 2</h3>
              <p className="text-green-700">This card should have green styling</p>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-purple-900 mb-2">Test Card 3</h3>
              <p className="text-purple-700">This card should have purple styling</p>
            </div>
          </div>
          
          <div className="flex space-x-4">
            <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition-colors">
              Primary Button
            </button>
            <button className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded-lg transition-colors">
              Secondary Button
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestAdminSimple;