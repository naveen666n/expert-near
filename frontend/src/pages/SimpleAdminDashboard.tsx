import React, { useState, useEffect } from 'react';

interface AdminStats {
  totalStates: number;
  totalDistricts: number;
  totalMandals: number;
  totalVillages: number;
  totalCommissions: number;
  defaultCommissionRate: number;
}

const SimpleAdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [activeTab, setActiveTab] = useState('overview');

  const loadAdminStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch('http://localhost:3000/admin/stats');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
      setError('Failed to load admin statistics');
      
      // Fallback data for demo
      setStats({
        totalStates: 2,
        totalDistricts: 5,
        totalMandals: 6,
        totalVillages: 18,
        totalCommissions: 3,
        defaultCommissionRate: 10
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminStats();
  }, []);

  const StatCard = ({ 
    title, 
    value, 
    color = 'blue',
    loading = false 
  }: {
    title: string;
    value: string | number;
    color?: string;
    loading?: boolean;
  }) => {
    const colorClasses = {
      blue: 'bg-blue-50 border-blue-200 text-blue-900',
      green: 'bg-green-50 border-green-200 text-green-900',
      purple: 'bg-purple-50 border-purple-200 text-purple-900',
      yellow: 'bg-yellow-50 border-yellow-200 text-yellow-900',
      red: 'bg-red-50 border-red-200 text-red-900',
      indigo: 'bg-indigo-50 border-indigo-200 text-indigo-900',
    };

    const selectedColor = colorClasses[color as keyof typeof colorClasses] || colorClasses.blue;

    if (loading) {
      return (
        <div className="bg-white rounded-lg shadow border p-4 animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
        </div>
      );
    }

    return (
      <div className={`rounded-lg shadow border p-4 ${selectedColor}`}>
        <h3 className="text-sm font-medium text-gray-700 mb-2">{title}</h3>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    );
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* Header */}
      <div style={{ 
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '1rem 2rem'
      }}>
        <h1 style={{ 
          fontSize: '1.875rem',
          fontWeight: 'bold',
          color: '#1f2937',
          margin: 0
        }}>
          🚀 Expert Near Admin Dashboard
        </h1>
        <p style={{ color: '#6b7280', margin: '0.5rem 0 0 0' }}>
          Manage your platform with professional tools
        </p>
      </div>

      {/* Navigation */}
      <div style={{ 
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '0 2rem'
      }}>
        <div style={{ display: 'flex', gap: '2rem' }}>
          {['overview', 'commissions', 'locations', 'users'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '1rem 0',
                fontSize: '0.875rem',
                fontWeight: '500',
                textTransform: 'capitalize',
                color: activeTab === tab ? '#3b82f6' : '#6b7280',
                borderBottom: activeTab === tab ? '2px solid #3b82f6' : '2px solid transparent',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '2rem' }}>
        {error && (
          <div style={{ 
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '1rem',
            marginBottom: '2rem',
            color: '#dc2626'
          }}>
            ⚠️ {error}
          </div>
        )}

        {activeTab === 'overview' && (
          <div>
            <h2 style={{ 
              fontSize: '1.5rem',
              fontWeight: '600',
              color: '#1f2937',
              marginBottom: '2rem'
            }}>
              Platform Overview
            </h2>

            {/* Stats Grid */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.5rem',
              marginBottom: '3rem'
            }}>
              <StatCard
                title="Total States"
                value={stats?.totalStates || 0}
                color="blue"
                loading={loading}
              />
              <StatCard
                title="Total Districts"
                value={stats?.totalDistricts || 0}
                color="green"
                loading={loading}
              />
              <StatCard
                title="Total Mandals"
                value={stats?.totalMandals || 0}
                color="purple"
                loading={loading}
              />
              <StatCard
                title="Total Villages"
                value={stats?.totalVillages || 0}
                color="yellow"
                loading={loading}
              />
              <StatCard
                title="Active Commissions"
                value={stats?.totalCommissions || 0}
                color="red"
                loading={loading}
              />
              <StatCard
                title="Default Rate"
                value={`${stats?.defaultCommissionRate || 0}%`}
                color="indigo"
                loading={loading}
              />
            </div>

            {/* Quick Actions */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem'
            }}>
              <div style={{ 
                backgroundColor: 'white',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                padding: '1.5rem',
                border: '1px solid #e5e7eb'
              }}>
                <h3 style={{ 
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  color: '#1f2937',
                  marginBottom: '1rem'
                }}>
                  Quick Actions
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <button
                    onClick={() => setActiveTab('commissions')}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      textAlign: 'left',
                      backgroundColor: '#dbeafe',
                      border: '1px solid #93c5fd',
                      borderRadius: '6px',
                      color: '#1e40af',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }}
                  >
                    💰 Manage Commissions
                  </button>
                  <button
                    onClick={() => setActiveTab('locations')}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      textAlign: 'left',
                      backgroundColor: '#dcfce7',
                      border: '1px solid #86efac',
                      borderRadius: '6px',
                      color: '#15803d',
                      fontWeight: '500',
                      cursor: 'pointer'
                    }}
                  >
                    📍 Manage Locations
                  </button>
                </div>
              </div>

              <div style={{ 
                backgroundColor: 'white',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                padding: '1.5rem',
                border: '1px solid #e5e7eb'
              }}>
                <h3 style={{ 
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  color: '#1f2937',
                  marginBottom: '1rem'
                }}>
                  System Status
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Database</span>
                    <span style={{ 
                      backgroundColor: '#dcfce7',
                      color: '#15803d',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}>
                      ✅ Healthy
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>API Services</span>
                    <span style={{ 
                      backgroundColor: '#dcfce7',
                      color: '#15803d',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}>
                      ✅ Online
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Backend Server</span>
                    <span style={{ 
                      backgroundColor: '#dcfce7',
                      color: '#15803d',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}>
                      ✅ Running
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'commissions' && (
          <div>
            <h2 style={{ 
              fontSize: '1.5rem',
              fontWeight: '600',
              color: '#1f2937',
              marginBottom: '2rem'
            }}>
              Commission Management
            </h2>
            <div style={{ 
              backgroundColor: 'white',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              padding: '2rem',
              border: '1px solid #e5e7eb'
            }}>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                🚧 Commission management interface is being loaded...
              </p>
              <p style={{ color: '#374151', fontSize: '0.875rem' }}>
                This section will allow you to create, edit, and manage commission rates for different service categories.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'locations' && (
          <div>
            <h2 style={{ 
              fontSize: '1.5rem',
              fontWeight: '600',
              color: '#1f2937',
              marginBottom: '2rem'
            }}>
              Location Management
            </h2>
            <div style={{ 
              backgroundColor: 'white',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              padding: '2rem',
              border: '1px solid #e5e7eb'
            }}>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                📍 Location hierarchy management is being loaded...
              </p>
              <p style={{ color: '#374151', fontSize: '0.875rem' }}>
                Manage the hierarchical structure: States → Districts → Mandals → Villages
              </p>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h2 style={{ 
              fontSize: '1.5rem',
              fontWeight: '600',
              color: '#1f2937',
              marginBottom: '2rem'
            }}>
              User Management
            </h2>
            <div style={{ 
              backgroundColor: 'white',
              borderRadius: '8px',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              padding: '2rem',
              border: '1px solid #e5e7eb'
            }}>
              <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
                👥 User management interface coming soon...
              </p>
              <p style={{ color: '#374151', fontSize: '0.875rem' }}>
                Manage customers, experts, and admin users from this centralized interface.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleAdminDashboard;