import React, { useState, useEffect } from 'react';

interface Metric {
  id: string;
  label: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
  trendPercent: number;
  unit?: string;
  color: 'green' | 'blue' | 'purple' | 'yellow' | 'red';
}

const RealTimeMetrics: React.FC = () => {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);

  const generateMockMetrics = (): Metric[] => {
    const baseMetrics: Omit<Metric, 'value' | 'trend' | 'trendPercent'>[] = [
      { id: 'active_users', label: 'Active Users', unit: '', color: 'green' },
      { id: 'avg_response_time', label: 'Avg Response Time', unit: 'ms', color: 'blue' },
      { id: 'api_calls', label: 'API Calls/min', unit: '', color: 'purple' },
      { id: 'error_rate', label: 'Error Rate', unit: '%', color: 'red' },
      { id: 'commission_revenue', label: 'Commission Revenue', unit: '₹', color: 'green' },
      { id: 'new_registrations', label: 'New Registrations', unit: '', color: 'yellow' }
    ];

    return baseMetrics.map(metric => {
      const baseValue = Math.floor(Math.random() * 1000) + 100;
      const trend: Metric['trend'] = ['up', 'down', 'stable'][Math.floor(Math.random() * 3)] as Metric['trend'];
      const trendPercent = Math.floor(Math.random() * 20) + 1;

      let value = baseValue;
      if (metric.id === 'avg_response_time') {
        value = Math.floor(Math.random() * 200) + 50;
      } else if (metric.id === 'error_rate') {
        value = Math.floor(Math.random() * 5) + 0.1;
      } else if (metric.id === 'commission_revenue') {
        value = Math.floor(Math.random() * 50000) + 10000;
      }

      return {
        ...metric,
        value,
        trend,
        trendPercent
      };
    });
  };

  const loadMetrics = () => {
    setLoading(true);
    // Simulate API call delay
    setTimeout(() => {
      setMetrics(generateMockMetrics());
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    loadMetrics();

    // Simulate real-time updates every 5 seconds
    const interval = setInterval(() => {
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        value: metric.id === 'avg_response_time' 
          ? Math.max(30, metric.value + (Math.random() - 0.5) * 20)
          : metric.id === 'error_rate'
          ? Math.max(0.1, metric.value + (Math.random() - 0.5) * 1)
          : metric.id === 'commission_revenue'
          ? metric.value + Math.floor(Math.random() * 1000)
          : Math.max(0, metric.value + Math.floor((Math.random() - 0.5) * 20)),
        trend: ['up', 'down', 'stable'][Math.floor(Math.random() * 3)] as Metric['trend'],
        trendPercent: Math.floor(Math.random() * 10) + 1
      })));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const formatValue = (value: number, unit?: string) => {
    if (unit === '₹') {
      return `₹${value.toLocaleString()}`;
    }
    if (unit === '%') {
      return `${value.toFixed(1)}%`;
    }
    if (unit === 'ms') {
      return `${Math.round(value)}ms`;
    }
    return value.toLocaleString();
  };

  const getTrendIcon = (trend: Metric['trend']) => {
    switch (trend) {
      case 'up':
        return (
          <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        );
      case 'down':
        return (
          <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
          </svg>
        );
      case 'stable':
        return (
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
          </svg>
        );
    }
  };

  const getTrendColor = (trend: Metric['trend']) => {
    switch (trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      case 'stable':
        return 'text-gray-600';
    }
  };

  const getCardColor = (color: Metric['color']) => {
    switch (color) {
      case 'green':
        return 'bg-green-50 border-green-200';
      case 'blue':
        return 'bg-blue-50 border-blue-200';
      case 'purple':
        return 'bg-purple-50 border-purple-200';
      case 'yellow':
        return 'bg-yellow-50 border-yellow-200';
      case 'red':
        return 'bg-red-50 border-red-200';
    }
  };

  const getValueColor = (color: Metric['color']) => {
    switch (color) {
      case 'green':
        return 'text-green-900';
      case 'blue':
        return 'text-blue-900';
      case 'purple':
        return 'text-purple-900';
      case 'yellow':
        return 'text-yellow-900';
      case 'red':
        return 'text-red-900';
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow border p-4 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              <div className="h-4 w-4 bg-gray-200 rounded"></div>
            </div>
            <div className="mt-2">
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
            <div className="mt-2 flex items-center">
              <div className="h-3 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Real-time Metrics</h2>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-500">Live updates every 5s</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <div
            key={metric.id}
            className={`rounded-lg shadow border p-4 transition-all duration-300 hover:shadow-md ${getCardColor(metric.color)}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-700">{metric.label}</h3>
              <div className="flex items-center space-x-1">
                {getTrendIcon(metric.trend)}
              </div>
            </div>
            
            <div className="mt-2">
              <p className={`text-2xl font-bold ${getValueColor(metric.color)}`}>
                {formatValue(metric.value, metric.unit)}
              </p>
            </div>
            
            <div className="mt-2 flex items-center text-xs">
              <span className={getTrendColor(metric.trend)}>
                {metric.trend === 'up' ? '+' : metric.trend === 'down' ? '-' : '±'}
                {metric.trendPercent}%
              </span>
              <span className="text-gray-500 ml-1">vs last period</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RealTimeMetrics;