import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
  businessName?: string;
  status?: string;
  rating?: number;
  completedJobs?: number;
}

interface Booking {
  id: string;
  serviceTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  price: number;
  location: string;
  category: string;
  duration: string;
  notes?: string;
  priority: 'high' | 'medium' | 'low';
}

interface Service {
  id: string;
  title: string;
  category: string;
  price: number;
  duration: string;
  description: string;
  isActive: boolean;
  bookingsCount: number;
  rating: number;
  revenue: number;
}

interface Analytics {
  period: string;
  revenue: number;
  bookings: number;
  growth: number;
  customers: number;
  avgRating: number;
}

interface Notification {
  id: string;
  type: 'booking' | 'payment' | 'review' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
}

const ExpertDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'services' | 'analytics' | 'profile'>('overview');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [analytics, setAnalytics] = useState<Analytics[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const mockBookings: Booking[] = [
    {
      id: '1',
      serviceTitle: 'Premium Plumbing Installation',
      customerName: 'John Smith',
      customerEmail: 'john.smith@email.com',
      customerPhone: '+1-555-0123',
      date: '2025-09-08',
      time: '2:00 PM',
      status: 'confirmed',
      price: 280,
      location: 'Downtown Business District',
      category: 'Plumbing Services',
      duration: '3 hours',
      notes: 'Complex pipe rerouting project for office renovation',
      priority: 'high'
    },
    {
      id: '2',
      serviceTitle: 'Smart Home Electrical Setup',
      customerName: 'Mary Johnson',
      customerEmail: 'mary.johnson@email.com',
      customerPhone: '+1-555-0456',
      date: '2025-09-09',
      time: '10:00 AM',
      status: 'pending',
      price: 450,
      location: 'Luxury Residential Complex',
      category: 'Smart Technology',
      duration: '5 hours',
      notes: 'Complete automation system installation for new construction',
      priority: 'high'
    },
    {
      id: '3',
      serviceTitle: 'Commercial HVAC Maintenance',
      customerName: 'David Wilson',
      customerEmail: 'david.wilson@company.com',
      customerPhone: '+1-555-0789',
      date: '2025-09-06',
      time: '9:00 AM',
      status: 'completed',
      price: 320,
      location: 'Corporate Office Building',
      category: 'HVAC Services',
      duration: '4 hours',
      priority: 'medium'
    },
    {
      id: '4',
      serviceTitle: 'Emergency Electrical Repair',
      customerName: 'Lisa Chen',
      customerEmail: 'lisa.chen@email.com',
      customerPhone: '+1-555-0234',
      date: '2025-09-11',
      time: '8:00 AM',
      status: 'in-progress',
      price: 180,
      location: 'Industrial Complex',
      category: 'Emergency Services',
      duration: '2 hours',
      notes: 'Urgent power restoration needed',
      priority: 'high'
    }
  ];

  const mockServices: Service[] = [
    {
      id: '1',
      title: 'Professional Plumbing Solutions',
      category: 'Plumbing Services',
      price: 85,
      duration: '1-4 hours',
      description: 'Expert plumbing services for residential and commercial properties',
      isActive: true,
      bookingsCount: 45,
      rating: 4.9,
      revenue: 12400
    },
    {
      id: '2',
      title: 'Smart Home Integration',
      category: 'Technology',
      price: 150,
      duration: '3-8 hours',
      description: 'Complete smart home automation and electrical systems',
      isActive: true,
      bookingsCount: 28,
      rating: 4.8,
      revenue: 18900
    },
    {
      id: '3',
      title: 'HVAC System Design & Installation',
      category: 'HVAC Services',
      price: 200,
      duration: '4-6 hours',
      description: 'Premium heating, ventilation, and air conditioning solutions',
      isActive: true,
      bookingsCount: 32,
      rating: 4.9,
      revenue: 15600
    },
    {
      id: '4',
      title: 'Emergency Repair Services',
      category: 'Emergency',
      price: 120,
      duration: '1-3 hours',
      description: '24/7 emergency repair and maintenance services',
      isActive: false,
      bookingsCount: 67,
      rating: 4.7,
      revenue: 8900
    }
  ];

  const mockAnalytics: Analytics[] = [
    { period: 'This Week', revenue: 2340, bookings: 12, growth: 18, customers: 10, avgRating: 4.9 },
    { period: 'This Month', revenue: 8960, bookings: 42, growth: 15, customers: 35, avgRating: 4.8 },
    { period: 'Last Quarter', revenue: 24800, bookings: 128, growth: 12, customers: 98, avgRating: 4.8 },
    { period: 'This Year', revenue: 89500, bookings: 467, growth: 28, customers: 342, avgRating: 4.9 }
  ];

  const mockNotifications: Notification[] = [
    {
      id: '1',
      type: 'booking',
      title: 'New High-Priority Booking',
      message: 'Smart Home Electrical Setup scheduled for tomorrow',
      timestamp: '10 minutes ago',
      read: false,
      priority: 'high'
    },
    {
      id: '2',
      type: 'payment',
      title: 'Payment Received',
      message: '$320 payment processed for HVAC maintenance',
      timestamp: '2 hours ago',
      read: false,
      priority: 'medium'
    },
    {
      id: '3',
      type: 'review',
      title: 'New 5-Star Review',
      message: 'David Wilson left an excellent review for your HVAC service',
      timestamp: '1 day ago',
      read: true,
      priority: 'low'
    },
    {
      id: '4',
      type: 'system',
      title: 'Profile Verification Complete',
      message: 'Your business credentials have been successfully verified',
      timestamp: '2 days ago',
      read: true,
      priority: 'medium'
    }
  ];

  useEffect(() => {
    const loadUserData = () => {
      try {
        const userData = localStorage.getItem('user');
        if (userData) {
          const parsedUser = JSON.parse(userData);
          setUser({
            ...parsedUser,
            rating: 4.9,
            completedJobs: 467,
            businessName: parsedUser.businessName || 'Premium Services LLC'
          });
        }
        
        setBookings(mockBookings);
        setServices(mockServices);
        setAnalytics(mockAnalytics);
        setNotifications(mockNotifications);
        setLoading(false);
      } catch (error) {
        console.error('Error loading user data:', error);
        setLoading(false);
      }
    };

    loadUserData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    navigate('/');
  };

  const getStatusBadge = (status: Booking['status']) => {
    const badges = {
      'pending': 'bg-warning text-dark',
      'confirmed': 'bg-primary text-white',
      'in-progress': 'bg-info text-white',
      'completed': 'bg-success text-white',
      'cancelled': 'bg-danger text-white'
    };
    return badges[status] || 'bg-secondary text-white';
  };

  const getPriorityBadge = (priority: string) => {
    const badges = {
      'high': 'bg-danger text-white',
      'medium': 'bg-warning text-dark',
      'low': 'bg-success text-white'
    };
    return badges[priority] || 'bg-secondary text-white';
  };

  const updateBookingStatus = (bookingId: string, newStatus: Booking['status']) => {
    setBookings(prev => prev.map(booking => 
      booking.id === bookingId ? { ...booking, status: newStatus } : booking
    ));
  };

  const toggleServiceStatus = (serviceId: string) => {
    setServices(prev => prev.map(service => 
      service.id === serviceId ? { ...service, isActive: !service.isActive } : service
    ));
  };

  const getTotalRevenue = () => analytics.find(a => a.period === 'This Month')?.revenue || 0;
  const getActiveBookings = () => bookings.filter(b => ['pending', 'confirmed', 'in-progress'].includes(b.status)).length;
  const getCompletedBookings = () => bookings.filter(b => b.status === 'completed').length;
  const getActiveServices = () => services.filter(s => s.isActive).length;

  if (loading) {
    return (
      <div className="min-vh-100 bg-premium-gradient d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted fw-medium">Loading your expert dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-premium-gradient">
      {/* Advanced Expert Navigation */}
      <nav className="navbar navbar-expand-lg glass-card-premium sticky-top">
        <div className="container-fluid px-4">
          <div className="navbar-brand d-flex align-items-center">
            <div className="bg-gradient-purple-premium rounded-3 p-2 me-3 shadow-soft">
              <span className="text-white fw-bold">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </span>
            </div>
            <div>
              <span className="display-premium fs-4 text-dark">Expert Portal</span>
              <br />
              <small className="text-muted fw-medium">
                {user?.businessName} • ⭐ {user?.rating} • {user?.completedJobs} jobs
              </small>
            </div>
          </div>
          
          <div className="navbar-nav ms-auto d-flex flex-row align-items-center gap-3">
            {/* Notification Bell */}
            <div className="dropdown">
              <button className="btn btn-outline-primary position-relative" data-bs-toggle="dropdown">
                <i className="fas fa-bell"></i>
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {notifications.filter(n => !n.read).length}
                </span>
              </button>
              <ul className="dropdown-menu dropdown-menu-end glass-card border-0 shadow-premium" style={{width: '350px'}}>
                <li><h6 className="dropdown-header">Recent Notifications</h6></li>
                {notifications.slice(0, 4).map((notification) => (
                  <li key={notification.id}>
                    <div className={`dropdown-item-text p-3 ${!notification.read ? 'bg-light' : ''}`}>
                      <div className="d-flex justify-content-between">
                        <strong className="text-dark">{notification.title}</strong>
                        <span className={`badge ${getPriorityBadge(notification.priority)} px-2 py-1`}>
                          {notification.priority}
                        </span>
                      </div>
                      <p className="mb-1 small text-muted">{notification.message}</p>
                      <small className="text-muted">{notification.timestamp}</small>
                    </div>
                  </li>
                ))}
                <li><hr className="dropdown-divider"/></li>
                <li><a className="dropdown-item text-center" href="#">View All Notifications</a></li>
              </ul>
            </div>

            <button
              onClick={() => navigate('/services')}
              className="btn btn-outline-primary btn-premium"
            >
              <i className="fas fa-store me-2"></i>Marketplace
            </button>

            <div className="dropdown">
              <button 
                className="btn btn-premium bg-gradient-purple-premium d-flex align-items-center gap-2 text-white border-0"
                data-bs-toggle="dropdown"
              >
                <div className="bg-white rounded-circle p-1">
                  <span className="text-primary fw-bold">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </span>
                </div>
                <span className="fw-semibold">{user?.firstName}</span>
                <i className="fas fa-chevron-down small"></i>
              </button>
              <ul className="dropdown-menu dropdown-menu-end glass-card border-0 shadow-premium">
                <li><h6 className="dropdown-header">Expert Account</h6></li>
                <li><a className="dropdown-item" href="#"><i className="fas fa-user-cog me-2"></i>Profile Settings</a></li>
                <li><a className="dropdown-item" href="#"><i className="fas fa-chart-bar me-2"></i>Analytics</a></li>
                <li><a className="dropdown-item" href="#"><i className="fas fa-money-bill me-2"></i>Payments</a></li>
                <li><a className="dropdown-item" href="#"><i className="fas fa-certificate me-2"></i>Certifications</a></li>
                <li><hr className="dropdown-divider"/></li>
                <li>
                  <button className="dropdown-item text-danger" onClick={handleLogout}>
                    <i className="fas fa-sign-out-alt me-2"></i>Sign Out
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </nav>

      {/* Expert Hero Section */}
      <section className="py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-8">
              <div className="stagger-animation stagger-1">
                <h1 className="display-premium text-gradient-premium mb-3">
                  Welcome back, Expert {user?.firstName}! 🚀
                </h1>
                <p className="lead text-muted mb-4">
                  Manage your services, track earnings, and grow your business with our 
                  comprehensive expert management platform.
                </p>
                <div className="d-flex gap-3">
                  <button className="btn btn-premium bg-gradient-purple-premium text-white px-4 py-3 hover-premium">
                    <i className="fas fa-plus me-2"></i>Add New Service
                  </button>
                  <button className="btn btn-premium border border-primary text-primary px-4 py-3 hover-premium">
                    <i className="fas fa-chart-line me-2"></i>View Analytics
                  </button>
                </div>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="row g-3">
                <div className="col-6">
                  <div className="glass-card-premium p-3 text-center stagger-animation stagger-2">
                    <div className="bg-gradient-gold rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center"
                         style={{width: '50px', height: '50px'}}>
                      <i className="fas fa-star text-white"></i>
                    </div>
                    <h4 className="fw-bold text-primary mb-0">{user?.rating}</h4>
                    <small className="text-muted">Expert Rating</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="glass-card-premium p-3 text-center stagger-animation stagger-3">
                    <div className="bg-gradient-secondary-premium rounded-circle mx-auto mb-2 d-flex align-items-center justify-content-center"
                         style={{width: '50px', height: '50px'}}>
                      <i className="fas fa-briefcase text-white"></i>
                    </div>
                    <h4 className="fw-bold text-primary mb-0">{user?.completedJobs}</h4>
                    <small className="text-muted">Jobs Done</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Expert Tab Navigation */}
      <section className="py-2">
        <div className="container">
          <div className="glass-card-premium rounded-4 p-3">
            <nav className="nav nav-pills nav-fill gap-2">
              {[
                {id: 'overview', label: 'Business Overview', icon: 'fas fa-chart-pie'},
                {id: 'bookings', label: 'Active Projects', icon: 'fas fa-tasks'},
                {id: 'services', label: 'Service Portfolio', icon: 'fas fa-cogs'},
                {id: 'analytics', label: 'Revenue Analytics', icon: 'fas fa-analytics'},
                {id: 'profile', label: 'Expert Profile', icon: 'fas fa-user-circle'}
              ].map((tab, index) => (
                <button
                  key={tab.id}
                  className={`nav-link btn-premium px-4 py-3 fw-semibold position-relative stagger-animation ${
                    activeTab === tab.id 
                      ? 'active bg-gradient-purple-premium text-white shadow-premium' 
                      : 'text-primary bg-white hover-premium'
                  }`}
                  onClick={() => setActiveTab(tab.id as any)}
                  style={{animationDelay: `${index * 0.1}s`}}
                >
                  <i className={`${tab.icon} me-2`}></i>
                  {tab.label}
                  {activeTab === tab.id && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-gold">
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </section>

      {/* Main Expert Content */}
      <main className="py-5">
        <div className="container">
          {/* Business Overview Tab */}
          {activeTab === 'overview' && (
            <div className="row g-4">
              {/* Advanced Business Metrics */}
              <div className="col-12">
                <div className="row g-4 mb-5">
                  {[
                    {
                      title: 'Monthly Revenue',
                      value: `$${getTotalRevenue().toLocaleString()}`,
                      change: '+15%',
                      icon: 'fas fa-dollar-sign',
                      gradient: 'bg-gradient-gold',
                      description: 'This month earnings'
                    },
                    {
                      title: 'Active Projects',
                      value: getActiveBookings(),
                      change: '+8%',
                      icon: 'fas fa-project-diagram',
                      gradient: 'bg-gradient-primary-premium',
                      description: 'Currently ongoing'
                    },
                    {
                      title: 'Completed Jobs',
                      value: getCompletedBookings(),
                      change: '+12%',
                      icon: 'fas fa-check-double',
                      gradient: 'bg-gradient-secondary-premium',
                      description: 'Successfully finished'
                    },
                    {
                      title: 'Active Services',
                      value: getActiveServices(),
                      change: '+5%',
                      icon: 'fas fa-tools',
                      gradient: 'bg-gradient-purple-premium',
                      description: 'Available offerings'
                    }
                  ].map((metric, index) => (
                    <div key={index} className="col-lg-3 col-md-6">
                      <div className="card-premium hover-premium stagger-animation" style={{animationDelay: `${index * 0.1}s`}}>
                        <div className="card-body p-4">
                          <div className="d-flex align-items-center justify-content-between mb-3">
                            <div className={`${metric.gradient} rounded-3 p-3 text-white shadow-soft`}>
                              <i className={`${metric.icon} fs-4`}></i>
                            </div>
                            <span className="badge bg-success-subtle text-success fw-semibold">
                              {metric.change}
                            </span>
                          </div>
                          <h3 className="display-6 fw-bold text-dark mb-1">{metric.value}</h3>
                          <h6 className="fw-semibold text-dark mb-1">{metric.title}</h6>
                          <p className="text-muted small mb-0">{metric.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* High-Priority Bookings */}
              <div className="col-lg-8">
                <div className="card-premium">
                  <div className="card-header bg-gradient-purple-premium text-white p-4 border-0">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <h4 className="fw-bold mb-1">High-Priority Projects</h4>
                        <p className="opacity-75 mb-0">Urgent and high-value client requests</p>
                      </div>
                      <button className="btn btn-light btn-premium">
                        <i className="fas fa-plus me-2"></i>New Project
                      </button>
                    </div>
                  </div>
                  <div className="card-body p-0">
                    {bookings.filter(b => b.priority === 'high' && b.status !== 'completed').map((booking, index) => (
                      <div key={booking.id} className="border-bottom p-4">
                        <div className="row align-items-center">
                          <div className="col-md-1">
                            <span className={`badge ${getPriorityBadge(booking.priority)} p-2`}>
                              <i className="fas fa-exclamation"></i>
                            </span>
                          </div>
                          <div className="col-md-6">
                            <h5 className="fw-bold text-dark mb-1">{booking.serviceTitle}</h5>
                            <p className="text-muted mb-2">
                              <i className="fas fa-user me-2"></i>{booking.customerName}
                            </p>
                            <div className="d-flex gap-3 small text-muted">
                              <span><i className="fas fa-calendar me-1"></i>{booking.date}</span>
                              <span><i className="fas fa-clock me-1"></i>{booking.time}</span>
                              <span><i className="fas fa-map-marker-alt me-1"></i>{booking.location}</span>
                            </div>
                          </div>
                          <div className="col-md-2 text-center">
                            <span className={`badge ${getStatusBadge(booking.status)} px-3 py-2 fw-semibold`}>
                              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                            </span>
                          </div>
                          <div className="col-md-3 text-end">
                            <h4 className="fw-bold text-success mb-1">${booking.price}</h4>
                            <div className="btn-group">
                              <button className="btn btn-sm btn-outline-primary">
                                <i className="fas fa-eye"></i>
                              </button>
                              <button className="btn btn-sm btn-outline-success">
                                <i className="fas fa-play"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Performance Analytics Card */}
              <div className="col-lg-4">
                <div className="card-premium">
                  <div className="card-header bg-gradient-gold text-white p-4 border-0">
                    <h5 className="fw-bold mb-0">Performance Metrics</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="text-center mb-4">
                      <div className="bg-gradient-gold rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
                           style={{width: '80px', height: '80px'}}>
                        <span className="text-white fw-bold fs-2">{user?.rating}</span>
                      </div>
                      <h5 className="fw-bold text-dark">Expert Rating</h5>
                      <div className="text-warning mb-2">
                        {[1,2,3,4,5].map(star => (
                          <i key={star} className={`fas fa-star ${star <= (user?.rating || 0) ? '' : 'text-muted'}`}></i>
                        ))}
                      </div>
                      <p className="text-muted small">Based on {user?.completedJobs} completed jobs</p>
                    </div>
                    
                    <div className="row g-3">
                      <div className="col-6 text-center">
                        <h4 className="fw-bold text-primary mb-0">98%</h4>
                        <small className="text-muted">Success Rate</small>
                      </div>
                      <div className="col-6 text-center">
                        <h4 className="fw-bold text-primary mb-0">24h</h4>
                        <small className="text-muted">Avg Response</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Top Performing Services */}
              <div className="col-12">
                <div className="card-premium">
                  <div className="card-header bg-gradient-secondary-premium text-white p-4 border-0">
                    <h4 className="fw-bold mb-1">Top Performing Services</h4>
                    <p className="opacity-75 mb-0">Your most successful and profitable offerings</p>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-4">
                      {services.filter(s => s.isActive).slice(0, 3).map((service, index) => (
                        <div key={service.id} className="col-lg-4">
                          <div className="card-premium hover-premium h-100">
                            <div className="card-body p-4">
                              <div className="d-flex justify-content-between align-items-start mb-3">
                                <h5 className="fw-bold text-dark">{service.title}</h5>
                                <span className="badge bg-success text-white">Active</span>
                              </div>
                              
                              <div className="row g-3 small mb-3">
                                <div className="col-6">
                                  <strong>Revenue:</strong><br/>
                                  <span className="text-success fw-bold">${service.revenue.toLocaleString()}</span>
                                </div>
                                <div className="col-6">
                                  <strong>Bookings:</strong><br/>
                                  <span className="text-primary fw-bold">{service.bookingsCount}</span>
                                </div>
                                <div className="col-6">
                                  <strong>Rating:</strong><br/>
                                  <span className="text-warning fw-bold">⭐ {service.rating}</span>
                                </div>
                                <div className="col-6">
                                  <strong>Rate:</strong><br/>
                                  <span className="text-dark fw-bold">${service.price}/hr</span>
                                </div>
                              </div>
                              
                              <div className="d-flex gap-2">
                                <button className="btn btn-outline-primary btn-sm flex-fill">
                                  <i className="fas fa-chart-line me-1"></i>Analytics
                                </button>
                                <button className="btn btn-outline-secondary btn-sm flex-fill">
                                  <i className="fas fa-edit me-1"></i>Edit
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active Projects Tab */}
          {activeTab === 'bookings' && (
            <div className="card-premium">
              <div className="card-header bg-gradient-purple-premium text-white p-4 border-0">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <h3 className="fw-bold mb-1">Project Management Center</h3>
                    <p className="opacity-75 mb-0">Advanced booking and project management dashboard</p>
                  </div>
                  <div className="d-flex gap-2">
                    <select className="form-select glass-input">
                      <option value="">All Projects</option>
                      <option value="pending">Pending Approval</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button className="btn btn-light btn-premium">
                      <i className="fas fa-filter me-2"></i>Filter
                    </button>
                    <button className="btn btn-light btn-premium">
                      <i className="fas fa-download me-2"></i>Export
                    </button>
                  </div>
                </div>
              </div>
              <div className="card-body p-0">
                {bookings.map((booking, index) => (
                  <div key={booking.id} className="p-4 border-bottom">
                    <div className="row align-items-center">
                      <div className="col-md-8">
                        <div className="d-flex align-items-center mb-3">
                          <span className={`badge ${getPriorityBadge(booking.priority)} me-3 p-2`}>
                            {booking.priority.toUpperCase()}
                          </span>
                          <div>
                            <h4 className="fw-bold text-dark mb-1">{booking.serviceTitle}</h4>
                            <p className="text-muted mb-0">
                              <i className="fas fa-user me-2"></i>Client: {booking.customerName}
                            </p>
                          </div>
                        </div>
                        
                        <div className="row g-3 small mb-3">
                          <div className="col-md-3">
                            <strong>Schedule:</strong><br/>
                            <span className="text-muted">{booking.date} at {booking.time}</span>
                          </div>
                          <div className="col-md-3">
                            <strong>Duration:</strong><br/>
                            <span className="text-muted">{booking.duration}</span>
                          </div>
                          <div className="col-md-3">
                            <strong>Location:</strong><br/>
                            <span className="text-muted">{booking.location}</span>
                          </div>
                          <div className="col-md-3">
                            <strong>Contact:</strong><br/>
                            <span className="text-muted">{booking.customerPhone}</span>
                          </div>
                        </div>
                        
                        {booking.notes && (
                          <div className="mb-2">
                            <strong className="small">Project Notes:</strong><br/>
                            <p className="text-muted small mb-0">{booking.notes}</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="col-md-4 text-end">
                        <h3 className="fw-bold text-success mb-2">${booking.price}</h3>
                        <span className={`badge ${getStatusBadge(booking.status)} px-3 py-2 fw-semibold mb-3`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                        
                        <div className="d-flex gap-2 justify-content-end mb-2">
                          {booking.status === 'pending' && (
                            <>
                              <button 
                                onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                                className="btn btn-success btn-sm"
                              >
                                <i className="fas fa-check me-1"></i>Accept
                              </button>
                              <button 
                                onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                                className="btn btn-danger btn-sm"
                              >
                                <i className="fas fa-times me-1"></i>Decline
                              </button>
                            </>
                          )}
                          {booking.status === 'confirmed' && (
                            <button 
                              onClick={() => updateBookingStatus(booking.id, 'in-progress')}
                              className="btn btn-primary btn-sm"
                            >
                              <i className="fas fa-play me-1"></i>Start Project
                            </button>
                          )}
                          {booking.status === 'in-progress' && (
                            <button 
                              onClick={() => updateBookingStatus(booking.id, 'completed')}
                              className="btn btn-success btn-sm"
                            >
                              <i className="fas fa-check-double me-1"></i>Complete
                            </button>
                          )}
                        </div>
                        
                        <div className="btn-group">
                          <button className="btn btn-outline-primary btn-sm">
                            <i className="fas fa-eye"></i>
                          </button>
                          <button className="btn btn-outline-secondary btn-sm">
                            <i className="fas fa-comment"></i>
                          </button>
                          <button className="btn btn-outline-info btn-sm">
                            <i className="fas fa-map"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Service Portfolio Tab */}
          {activeTab === 'services' && (
            <div className="row g-4">
              <div className="col-12">
                <div className="card-premium mb-4">
                  <div className="card-header bg-gradient-purple-premium text-white p-4 border-0">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <h3 className="fw-bold mb-1">Service Portfolio Management</h3>
                        <p className="opacity-75 mb-0">Manage your professional services and offerings</p>
                      </div>
                      <button className="btn btn-light btn-premium">
                        <i className="fas fa-plus me-2"></i>Create New Service
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {services.map((service, index) => (
                <div key={service.id} className="col-lg-6">
                  <div className="card-premium hover-premium h-100">
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="flex-fill">
                          <div className="d-flex align-items-center mb-2">
                            <h4 className="fw-bold text-dark me-3">{service.title}</h4>
                            <div className="form-check form-switch">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                checked={service.isActive}
                                onChange={() => toggleServiceStatus(service.id)}
                              />
                            </div>
                          </div>
                          <p className="text-muted mb-3">{service.description}</p>
                        </div>
                        <span className={`badge ${service.isActive ? 'bg-success' : 'bg-secondary'} text-white ms-3`}>
                          {service.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      
                      <div className="row g-3 mb-4">
                        <div className="col-6">
                          <div className="text-center p-3 bg-light rounded-3">
                            <h4 className="fw-bold text-success mb-1">${service.revenue.toLocaleString()}</h4>
                            <small className="text-muted">Total Revenue</small>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="text-center p-3 bg-light rounded-3">
                            <h4 className="fw-bold text-primary mb-1">{service.bookingsCount}</h4>
                            <small className="text-muted">Total Bookings</small>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="text-center p-3 bg-light rounded-3">
                            <h4 className="fw-bold text-warning mb-1">⭐ {service.rating}</h4>
                            <small className="text-muted">Rating</small>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="text-center p-3 bg-light rounded-3">
                            <h4 className="fw-bold text-dark mb-1">${service.price}</h4>
                            <small className="text-muted">Per Hour</small>
                          </div>
                        </div>
                      </div>
                      
                      <div className="d-flex gap-2">
                        <button className="btn btn-outline-primary flex-fill">
                          <i className="fas fa-edit me-2"></i>Edit Service
                        </button>
                        <button className="btn btn-outline-success flex-fill">
                          <i className="fas fa-chart-line me-2"></i>Analytics
                        </button>
                        <button className="btn btn-outline-secondary">
                          <i className="fas fa-copy"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Revenue Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="row g-4">
              <div className="col-12">
                <div className="card-premium mb-4">
                  <div className="card-header bg-gradient-gold text-white p-4 border-0">
                    <h3 className="fw-bold mb-1">Revenue Analytics Dashboard</h3>
                    <p className="opacity-75 mb-0">Comprehensive financial insights and performance metrics</p>
                  </div>
                </div>
              </div>

              {analytics.map((period, index) => (
                <div key={index} className="col-lg-3 col-md-6">
                  <div className="card-premium hover-premium stagger-animation" style={{animationDelay: `${index * 0.1}s`}}>
                    <div className="card-body p-4 text-center">
                      <h5 className="fw-bold text-dark mb-3">{period.period}</h5>
                      
                      <div className="mb-4">
                        <h2 className="display-6 fw-bold text-success mb-1">
                          ${period.revenue.toLocaleString()}
                        </h2>
                        <span className={`badge ${period.growth >= 0 ? 'bg-success' : 'bg-danger'} text-white`}>
                          {period.growth >= 0 ? '+' : ''}{period.growth}% growth
                        </span>
                      </div>
                      
                      <div className="row g-2 small">
                        <div className="col-6">
                          <div className="p-2 bg-light rounded">
                            <strong>{period.bookings}</strong><br/>
                            <span className="text-muted">Projects</span>
                          </div>
                        </div>
                        <div className="col-6">
                          <div className="p-2 bg-light rounded">
                            <strong>{period.customers}</strong><br/>
                            <span className="text-muted">Customers</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-3">
                        <div className="text-warning">
                          ⭐ <strong>{period.avgRating}</strong>
                          <br/>
                          <small className="text-muted">Avg Rating</small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="col-12">
                <div className="card-premium">
                  <div className="card-header bg-gradient-secondary-premium text-white p-4 border-0">
                    <h4 className="fw-bold mb-0">Revenue Breakdown by Service Category</h4>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-4">
                      {services.map((service, index) => (
                        <div key={service.id} className="col-lg-3 col-md-6">
                          <div className="text-center p-4 border rounded-3">
                            <h5 className="fw-bold text-dark mb-2">{service.category}</h5>
                            <h3 className="fw-bold text-success mb-2">${service.revenue.toLocaleString()}</h3>
                            <div className="progress mb-2" style={{height: '8px'}}>
                              <div 
                                className="progress-bar bg-gradient-primary-premium" 
                                style={{width: `${(service.revenue / Math.max(...services.map(s => s.revenue))) * 100}%`}}
                              ></div>
                            </div>
                            <small className="text-muted">{service.bookingsCount} bookings • {service.rating}⭐</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Expert Profile Tab */}
          {activeTab === 'profile' && (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="card-premium">
                  <div className="card-header bg-gradient-purple-premium text-white p-4 border-0">
                    <h3 className="fw-bold mb-1">Expert Profile Management</h3>
                    <p className="opacity-75 mb-0">Manage your professional information and credentials</p>
                  </div>
                  <div className="card-body p-4">
                    <form>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">First Name</label>
                          <input 
                            type="text" 
                            className="form-control glass-input" 
                            value={user?.firstName || ''} 
                            readOnly 
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">Last Name</label>
                          <input 
                            type="text" 
                            className="form-control glass-input" 
                            value={user?.lastName || ''} 
                            readOnly 
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">Business Name</label>
                          <input 
                            type="text" 
                            className="form-control glass-input" 
                            value={user?.businessName || ''} 
                            readOnly 
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">Professional Rating</label>
                          <div className="input-group">
                            <input 
                              type="text" 
                              className="form-control glass-input" 
                              value={`${user?.rating} ⭐ (${user?.completedJobs} jobs)`} 
                              readOnly 
                            />
                          </div>
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">Email Address</label>
                          <input 
                            type="email" 
                            className="form-control glass-input" 
                            value={user?.email || ''} 
                            readOnly 
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">Phone Number</label>
                          <input 
                            type="tel" 
                            className="form-control glass-input" 
                            value={user?.phone || ''} 
                            readOnly 
                          />
                        </div>
                        <div className="col-12">
                          <div className="d-flex gap-3 pt-3">
                            <button type="button" className="btn btn-premium bg-gradient-purple-premium text-white px-4">
                              <i className="fas fa-edit me-2"></i>Edit Profile
                            </button>
                            <button type="button" className="btn btn-outline-primary">
                              <i className="fas fa-certificate me-2"></i>Manage Certifications
                            </button>
                            <button type="button" className="btn btn-outline-success">
                              <i className="fas fa-upload me-2"></i>Upload Documents
                            </button>
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
              
              <div className="col-lg-4">
                <div className="card-premium mb-4">
                  <div className="card-header bg-gradient-gold text-white p-4 border-0">
                    <h5 className="fw-bold mb-0">Professional Status</h5>
                  </div>
                  <div className="card-body p-4 text-center">
                    <div className="mb-3">
                      <div className="bg-gradient-gold rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
                           style={{width: '80px', height: '80px'}}>
                        <i className="fas fa-award text-white fs-2"></i>
                      </div>
                      <h4 className="fw-bold text-dark">Premium Expert</h4>
                      <p className="text-muted">Verified Professional</p>
                    </div>
                    
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span>Profile Completion</span>
                      <strong>95%</strong>
                    </div>
                    <div className="progress mb-4">
                      <div className="progress-bar bg-gradient-gold" style={{width: '95%'}}></div>
                    </div>
                    
                    <button className="btn btn-outline-primary w-100 mb-2">
                      <i className="fas fa-eye me-2"></i>View Public Profile
                    </button>
                    <button className="btn btn-outline-success w-100">
                      <i className="fas fa-share me-2"></i>Share Profile
                    </button>
                  </div>
                </div>
                
                <div className="card-premium">
                  <div className="card-header bg-gradient-secondary-premium text-white p-4 border-0">
                    <h5 className="fw-bold mb-0">Quick Actions</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="d-grid gap-2">
                      <button className="btn btn-outline-primary">
                        <i className="fas fa-calendar-plus me-2"></i>Block Calendar Dates
                      </button>
                      <button className="btn btn-outline-info">
                        <i className="fas fa-bell me-2"></i>Notification Settings
                      </button>
                      <button className="btn btn-outline-warning">
                        <i className="fas fa-credit-card me-2"></i>Payment Methods
                      </button>
                      <button className="btn btn-outline-secondary">
                        <i className="fas fa-cog me-2"></i>Account Settings
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ExpertDashboard;