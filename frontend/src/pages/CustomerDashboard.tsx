import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
}

interface Booking {
  id: string;
  serviceTitle: string;
  expertName: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  price: number;
  location: string;
  category: string;
}

interface Service {
  id: string;
  title: string;
  category: string;
  rating: number;
  reviewCount: number;
  price: number;
  image: string;
}

interface ActivityFeed {
  id: string;
  type: 'booking' | 'payment' | 'review' | 'message';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  color: string;
}

const CustomerDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'services' | 'activity' | 'settings'>('overview');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [recentServices, setRecentServices] = useState<Service[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityFeed[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadUserData();
    loadDashboardData();
  }, []);

  const loadUserData = () => {
    const userData = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!userData || !token) {
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
    } catch (error) {
      console.error('Error parsing user data:', error);
      navigate('/login');
    }
  };

  const loadDashboardData = async () => {
    try {
      const mockBookings: Booking[] = [
        {
          id: '1',
          serviceTitle: 'Premium Home Cleaning Service',
          expertName: 'Sarah Johnson',
          date: '2025-09-10',
          time: '10:00 AM',
          status: 'confirmed',
          price: 120,
          location: 'Downtown Corporate District',
          category: 'Home Services'
        },
        {
          id: '2', 
          serviceTitle: 'Emergency Plumbing Repair',
          expertName: 'Michael Wilson',
          date: '2025-09-08',
          time: '2:00 PM',
          status: 'completed',
          price: 180,
          location: 'Residential Complex A',
          category: 'Emergency Services'
        },
        {
          id: '3',
          serviceTitle: 'HVAC System Installation',
          expertName: 'David Chen',
          date: '2025-09-15',
          time: '11:00 AM',
          status: 'pending',
          price: 450,
          location: 'New Construction Site',
          category: 'HVAC Services'
        },
        {
          id: '4',
          serviceTitle: 'Electrical Safety Inspection',
          expertName: 'Jennifer Rodriguez',
          date: '2025-09-12',
          time: '3:00 PM',
          status: 'in-progress',
          price: 95,
          location: 'Office Building B',
          category: 'Safety & Inspection'
        }
      ];

      const mockRecentServices: Service[] = [
        {
          id: '1',
          title: 'Professional Deep Cleaning',
          category: 'Home Services',
          rating: 4.9,
          reviewCount: 247,
          price: 85,
          image: '🏠'
        },
        {
          id: '2',
          title: '24/7 Emergency Plumbing',
          category: 'Emergency Services',
          rating: 4.8,
          reviewCount: 189,
          price: 125,
          image: '🔧'
        },
        {
          id: '3',
          title: 'Smart Home Installation',
          category: 'Technology',
          rating: 4.9,
          reviewCount: 156,
          price: 295,
          image: '⚡'
        },
        {
          id: '4',
          title: 'Garden Landscaping Design',
          category: 'Outdoor Services',
          rating: 4.7,
          reviewCount: 203,
          price: 175,
          image: '🌿'
        }
      ];

      const mockActivityFeed: ActivityFeed[] = [
        {
          id: '1',
          type: 'booking',
          title: 'Service Confirmed',
          description: 'Premium Home Cleaning scheduled for Sept 10',
          timestamp: '2 hours ago',
          icon: '✅',
          color: 'text-success'
        },
        {
          id: '2',
          type: 'payment',
          title: 'Payment Processed',
          description: '$180 payment for Emergency Plumbing completed',
          timestamp: '1 day ago',
          icon: '💳',
          color: 'text-primary'
        },
        {
          id: '3',
          type: 'review',
          title: 'Review Submitted',
          description: 'You rated Michael Wilson 5 stars',
          timestamp: '2 days ago',
          icon: '⭐',
          color: 'text-warning'
        },
        {
          id: '4',
          type: 'message',
          title: 'New Message',
          description: 'David Chen sent project update details',
          timestamp: '3 days ago',
          icon: '💬',
          color: 'text-info'
        }
      ];

      setBookings(mockBookings);
      setRecentServices(mockRecentServices);
      setActivityFeed(mockActivityFeed);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    toast.success('Logged out successfully');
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

  const getTotalSpent = () => bookings.reduce((sum, booking) => sum + booking.price, 0);
  const getCompletedBookings = () => bookings.filter(b => b.status === 'completed').length;
  const getActiveBookings = () => bookings.filter(b => ['pending', 'confirmed', 'in-progress'].includes(b.status)).length;

  if (loading) {
    return (
      <div className="min-vh-100 bg-premium-gradient d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted fw-medium">Loading your premium dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-premium-gradient">
      {/* Premium Navigation Header */}
      <nav className="navbar navbar-expand-lg glass-card-premium sticky-top">
        <div className="container-fluid px-4">
          <Link className="navbar-brand d-flex align-items-center" to="/">
            <div className="bg-gradient-primary-premium rounded-3 p-2 me-3 shadow-soft">
              <span className="text-white fw-bold fs-6">EN</span>
            </div>
            <span className="display-premium fs-4 text-dark">Expert Near</span>
          </Link>
          
          <div className="navbar-nav ms-auto d-flex flex-row align-items-center gap-3">
            <Link 
              to="/services" 
              className="btn btn-outline-primary btn-premium px-4"
            >
              Explore Services
            </Link>
            
            <div className="dropdown">
              <button 
                className="btn btn-premium bg-gradient-premium d-flex align-items-center gap-2 text-white border-0"
                type="button" 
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
                <li><h6 className="dropdown-header">Account</h6></li>
                <li><a className="dropdown-item" href="#"><i className="fas fa-user me-2"></i>Profile Settings</a></li>
                <li><a className="dropdown-item" href="#"><i className="fas fa-bell me-2"></i>Notifications</a></li>
                <li><a className="dropdown-item" href="#"><i className="fas fa-credit-card me-2"></i>Billing</a></li>
                <li><hr className="dropdown-divider" /></li>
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

      {/* Hero Welcome Section */}
      <section className="py-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-8">
              <div className="stagger-animation stagger-1">
                <h1 className="display-premium text-gradient-premium mb-3">
                  Welcome back, {user?.firstName}! 🎉
                </h1>
                <p className="lead text-muted mb-4">
                  Manage your bookings, discover new services, and track your service history 
                  from your personalized dashboard.
                </p>
                <div className="d-flex gap-3">
                  <Link 
                    to="/services" 
                    className="btn btn-premium bg-gradient-primary-premium text-white px-4 py-3 hover-premium"
                  >
                    <i className="fas fa-plus me-2"></i>Book New Service
                  </Link>
                  <button className="btn btn-premium border border-primary text-primary px-4 py-3 hover-premium">
                    <i className="fas fa-calendar me-2"></i>View Calendar
                  </button>
                </div>
              </div>
            </div>
            <div className="col-lg-4 text-center">
              <div className="glass-card-premium p-4 stagger-animation stagger-2">
                <div className="bg-gradient-secondary-premium rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center float-animation" 
                     style={{width: '120px', height: '120px'}}>
                  <i className="fas fa-chart-line text-white" style={{fontSize: '3rem'}}></i>
                </div>
                <h5 className="fw-bold text-dark mb-2">Premium Member</h5>
                <p className="text-muted small">Enjoy exclusive benefits and priority support</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Advanced Tab Navigation */}
      <section className="py-2">
        <div className="container">
          <div className="glass-card-premium rounded-4 p-3">
            <nav className="nav nav-pills nav-fill gap-2" role="tablist">
              {[
                {id: 'overview', label: 'Dashboard Overview', icon: 'fas fa-tachometer-alt'},
                {id: 'bookings', label: 'Active Bookings', icon: 'fas fa-calendar-check'},
                {id: 'services', label: 'Explore Services', icon: 'fas fa-search'},
                {id: 'activity', label: 'Recent Activity', icon: 'fas fa-history'},
                {id: 'settings', label: 'Account Settings', icon: 'fas fa-cog'}
              ].map((tab, index) => (
                <button
                  key={tab.id}
                  className={`nav-link btn-premium px-4 py-3 fw-semibold position-relative stagger-animation ${
                    activeTab === tab.id 
                      ? 'active bg-gradient-primary-premium text-white shadow-premium' 
                      : 'text-primary bg-white hover-premium'
                  }`}
                  onClick={() => setActiveTab(tab.id as any)}
                  style={{animationDelay: `${index * 0.1}s`}}
                >
                  <i className={`${tab.icon} me-2`}></i>
                  {tab.label}
                  {activeTab === tab.id && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-warning">
                      <i className="fas fa-check small"></i>
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="py-5">
        <div className="container">
          {/* Dashboard Overview Tab */}
          {activeTab === 'overview' && (
            <div className="row g-4">
              {/* Advanced Statistics Cards */}
              <div className="col-12">
                <div className="row g-4 mb-5">
                  {[
                    {
                      title: 'Total Bookings',
                      value: bookings.length,
                      change: '+12%',
                      icon: 'fas fa-calendar-alt',
                      gradient: 'bg-gradient-primary-premium',
                      description: 'Services scheduled'
                    },
                    {
                      title: 'Completed Services',
                      value: getCompletedBookings(),
                      change: '+8%',
                      icon: 'fas fa-check-circle',
                      gradient: 'bg-gradient-secondary-premium',
                      description: 'Successfully finished'
                    },
                    {
                      title: 'Active Bookings',
                      value: getActiveBookings(),
                      change: '+15%',
                      icon: 'fas fa-clock',
                      gradient: 'bg-gradient-purple-premium',
                      description: 'Currently ongoing'
                    },
                    {
                      title: 'Total Investment',
                      value: `$${getTotalSpent()}`,
                      change: '+23%',
                      icon: 'fas fa-dollar-sign',
                      gradient: 'bg-gradient-gold',
                      description: 'Money well spent'
                    }
                  ].map((stat, index) => (
                    <div key={index} className="col-lg-3 col-md-6">
                      <div className="card-premium hover-premium stagger-animation" style={{animationDelay: `${index * 0.1}s`}}>
                        <div className="card-body p-4">
                          <div className="d-flex align-items-center justify-content-between mb-3">
                            <div className={`${stat.gradient} rounded-3 p-3 text-white shadow-soft`}>
                              <i className={`${stat.icon} fs-4`}></i>
                            </div>
                            <span className="badge bg-success-subtle text-success fw-semibold">
                              {stat.change}
                            </span>
                          </div>
                          <h3 className="display-6 fw-bold text-dark mb-1">{stat.value}</h3>
                          <h6 className="fw-semibold text-dark mb-1">{stat.title}</h6>
                          <p className="text-muted small mb-0">{stat.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming Bookings - Premium Design */}
              <div className="col-lg-8">
                <div className="card-premium hover-premium">
                  <div className="card-header bg-gradient-primary-premium text-white p-4 border-0">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <h4 className="fw-bold mb-1">Upcoming Bookings</h4>
                        <p className="opacity-75 mb-0">Your scheduled services and appointments</p>
                      </div>
                      <button className="btn btn-light btn-premium">
                        <i className="fas fa-calendar-plus me-2"></i>Schedule New
                      </button>
                    </div>
                  </div>
                  <div className="card-body p-0">
                    {bookings.filter(b => b.status !== 'completed').map((booking, index) => (
                      <div key={booking.id} className="border-bottom p-4">
                        <div className="row align-items-center">
                          <div className="col-md-1">
                            <div className="bg-gradient-primary-premium rounded-circle text-white d-flex align-items-center justify-content-center" 
                                 style={{width: '50px', height: '50px'}}>
                              <span className="fw-bold">{booking.category.charAt(0)}</span>
                            </div>
                          </div>
                          <div className="col-md-7">
                            <h5 className="fw-bold text-dark mb-1">{booking.serviceTitle}</h5>
                            <p className="text-muted mb-2">
                              <i className="fas fa-user me-2"></i>Expert: {booking.expertName}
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
                          <div className="col-md-2 text-end">
                            <h4 className="fw-bold text-primary mb-1">${booking.price}</h4>
                            <div className="btn-group">
                              <button className="btn btn-sm btn-outline-primary">
                                <i className="fas fa-eye"></i>
                              </button>
                              <button className="btn btn-sm btn-outline-secondary">
                                <i className="fas fa-edit"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Activity Feed */}
              <div className="col-lg-4">
                <div className="card-premium">
                  <div className="card-header bg-gradient-secondary-premium text-white p-4 border-0">
                    <h5 className="fw-bold mb-0">Recent Activity</h5>
                  </div>
                  <div className="card-body p-0">
                    {activityFeed.map((activity) => (
                      <div key={activity.id} className="p-4 border-bottom">
                        <div className="d-flex align-items-start">
                          <div className={`me-3 rounded-circle bg-light p-2 ${activity.color}`}>
                            <span style={{fontSize: '1.2rem'}}>{activity.icon}</span>
                          </div>
                          <div className="flex-fill">
                            <h6 className="fw-bold mb-1 text-dark">{activity.title}</h6>
                            <p className="text-muted small mb-1">{activity.description}</p>
                            <span className="text-muted" style={{fontSize: '0.75rem'}}>{activity.timestamp}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recommended Services */}
              <div className="col-12">
                <div className="card-premium">
                  <div className="card-header bg-gradient-purple-premium text-white p-4 border-0">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <h4 className="fw-bold mb-1">Recommended Services</h4>
                        <p className="opacity-75 mb-0">Curated services based on your preferences</p>
                      </div>
                      <Link to="/services" className="btn btn-light btn-premium">
                        View All Services
                      </Link>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-4">
                      {recentServices.map((service, index) => (
                        <div key={service.id} className="col-lg-3 col-md-6">
                          <div className="card-premium hover-premium h-100">
                            <div className="card-body p-4 text-center">
                              <div className="bg-gradient-primary-premium rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center"
                                   style={{width: '70px', height: '70px'}}>
                                <span style={{fontSize: '2rem'}}>{service.image}</span>
                              </div>
                              <h5 className="fw-bold text-dark mb-2">{service.title}</h5>
                              <p className="text-muted small mb-3">{service.category}</p>
                              <div className="d-flex justify-content-center align-items-center mb-3">
                                <div className="text-warning me-2">
                                  <i className="fas fa-star"></i>
                                  <span className="fw-semibold ms-1">{service.rating}</span>
                                </div>
                                <span className="text-muted small">({service.reviewCount} reviews)</span>
                              </div>
                              <div className="d-flex justify-content-between align-items-center">
                                <h4 className="fw-bold text-primary mb-0">${service.price}</h4>
                                <Link 
                                  to={`/booking?service=${service.id}`}
                                  className="btn btn-premium bg-gradient-primary-premium text-white px-3"
                                >
                                  Book Now
                                </Link>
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

          {/* All Bookings Tab */}
          {activeTab === 'bookings' && (
            <div className="card-premium">
              <div className="card-header bg-gradient-primary-premium text-white p-4 border-0">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <h3 className="fw-bold mb-1">Booking Management</h3>
                    <p className="opacity-75 mb-0">Comprehensive view of all your service appointments</p>
                  </div>
                  <div className="d-flex gap-2">
                    <select className="form-select glass-input">
                      <option value="">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button className="btn btn-light btn-premium">
                      <i className="fas fa-download me-2"></i>Export
                    </button>
                  </div>
                </div>
              </div>
              <div className="card-body p-0">
                {bookings.map((booking) => (
                  <div key={booking.id} className="p-4 border-bottom">
                    <div className="row align-items-center">
                      <div className="col-md-8">
                        <div className="d-flex align-items-center mb-3">
                          <div className="bg-gradient-primary-premium rounded-3 text-white p-3 me-3">
                            <i className="fas fa-wrench"></i>
                          </div>
                          <div>
                            <h4 className="fw-bold text-dark mb-1">{booking.serviceTitle}</h4>
                            <p className="text-muted mb-0">
                              <i className="fas fa-user me-2"></i>Expert: {booking.expertName}
                            </p>
                          </div>
                        </div>
                        <div className="row g-3 small">
                          <div className="col-md-4">
                            <strong className="text-dark">Date & Time</strong><br/>
                            <span className="text-muted">{booking.date} at {booking.time}</span>
                          </div>
                          <div className="col-md-4">
                            <strong className="text-dark">Location</strong><br/>
                            <span className="text-muted">{booking.location}</span>
                          </div>
                          <div className="col-md-4">
                            <strong className="text-dark">Category</strong><br/>
                            <span className="text-muted">{booking.category}</span>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-4 text-end">
                        <h3 className="fw-bold text-primary mb-2">${booking.price}</h3>
                        <span className={`badge ${getStatusBadge(booking.status)} px-3 py-2 fw-semibold mb-3`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                        <div className="d-flex gap-2 justify-content-end">
                          <button className="btn btn-outline-primary btn-sm">
                            <i className="fas fa-eye me-1"></i>Details
                          </button>
                          {booking.status === 'completed' && (
                            <button className="btn btn-outline-warning btn-sm">
                              <i className="fas fa-star me-1"></i>Review
                            </button>
                          )}
                          {booking.status === 'pending' && (
                            <button className="btn btn-outline-danger btn-sm">
                              <i className="fas fa-times me-1"></i>Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Services Tab */}
          {activeTab === 'services' && (
            <div className="row g-4">
              <div className="col-12">
                <div className="card-premium mb-4">
                  <div className="card-body p-4">
                    <div className="row align-items-center">
                      <div className="col-md-8">
                        <h3 className="fw-bold text-gradient-premium mb-2">Explore Premium Services</h3>
                        <p className="text-muted mb-0">Discover and book from our curated selection of professional services</p>
                      </div>
                      <div className="col-md-4">
                        <div className="input-group">
                          <input type="text" className="form-control glass-input" placeholder="Search services..."/>
                          <button className="btn btn-primary">
                            <i className="fas fa-search"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {recentServices.map((service, index) => (
                <div key={service.id} className="col-lg-6">
                  <div className="card-premium hover-premium h-100">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-center mb-3">
                        <div className="bg-gradient-primary-premium rounded-3 text-white p-3 me-3">
                          <span style={{fontSize: '1.5rem'}}>{service.image}</span>
                        </div>
                        <div className="flex-fill">
                          <h4 className="fw-bold text-dark mb-1">{service.title}</h4>
                          <p className="text-muted mb-0">{service.category}</p>
                        </div>
                        <div className="text-end">
                          <div className="text-warning mb-1">
                            <i className="fas fa-star"></i>
                            <span className="fw-semibold ms-1">{service.rating}</span>
                          </div>
                          <small className="text-muted">({service.reviewCount} reviews)</small>
                        </div>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <h3 className="fw-bold text-primary mb-0">From ${service.price}</h3>
                        <div className="d-flex gap-2">
                          <button className="btn btn-outline-primary btn-sm">
                            <i className="fas fa-heart"></i>
                          </button>
                          <Link 
                            to={`/booking?service=${service.id}`}
                            className="btn btn-premium bg-gradient-primary-premium text-white px-4"
                          >
                            Book Service
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Activity Tab */}
          {activeTab === 'activity' && (
            <div className="card-premium">
              <div className="card-header bg-gradient-secondary-premium text-white p-4 border-0">
                <h3 className="fw-bold mb-1">Activity Timeline</h3>
                <p className="opacity-75 mb-0">Complete history of your interactions and transactions</p>
              </div>
              <div className="card-body p-4">
                <div className="timeline">
                  {activityFeed.map((activity, index) => (
                    <div key={activity.id} className="timeline-item mb-4">
                      <div className="row">
                        <div className="col-md-2 text-center">
                          <div className={`bg-gradient-primary-premium rounded-circle text-white mx-auto d-flex align-items-center justify-content-center ${activity.color}`}
                               style={{width: '60px', height: '60px'}}>
                            <span style={{fontSize: '1.5rem'}}>{activity.icon}</span>
                          </div>
                        </div>
                        <div className="col-md-10">
                          <div className="card-premium mb-3">
                            <div className="card-body p-4">
                              <div className="d-flex justify-content-between align-items-start mb-2">
                                <h5 className="fw-bold text-dark">{activity.title}</h5>
                                <span className="text-muted small">{activity.timestamp}</span>
                              </div>
                              <p className="text-muted mb-0">{activity.description}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="card-premium">
                  <div className="card-header bg-gradient-primary-premium text-white p-4 border-0">
                    <h3 className="fw-bold mb-1">Account Settings</h3>
                    <p className="opacity-75 mb-0">Manage your personal information and preferences</p>
                  </div>
                  <div className="card-body p-4">
                    <form>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-dark">First Name</label>
                          <input 
                            type="text" 
                            className="form-control glass-input" 
                            value={user?.firstName || ''} 
                            readOnly
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-dark">Last Name</label>
                          <input 
                            type="text" 
                            className="form-control glass-input" 
                            value={user?.lastName || ''} 
                            readOnly
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-dark">Email Address</label>
                          <input 
                            type="email" 
                            className="form-control glass-input" 
                            value={user?.email || ''} 
                            readOnly
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-dark">Phone Number</label>
                          <input 
                            type="tel" 
                            className="form-control glass-input" 
                            value={user?.phone || ''} 
                            placeholder="Not provided"
                            readOnly
                          />
                        </div>
                        <div className="col-12">
                          <div className="d-flex gap-3 pt-3">
                            <button type="button" className="btn btn-premium bg-gradient-primary-premium text-white px-4">
                              <i className="fas fa-edit me-2"></i>Edit Profile
                            </button>
                            <button type="button" className="btn btn-outline-primary">
                              <i className="fas fa-key me-2"></i>Change Password
                            </button>
                          </div>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
              
              <div className="col-lg-4">
                <div className="card-premium">
                  <div className="card-header bg-gradient-secondary-premium text-white p-4 border-0">
                    <h5 className="fw-bold mb-0">Preferences</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="fw-semibold">Email Notifications</span>
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox" defaultChecked />
                      </div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="fw-semibold">SMS Alerts</span>
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox" defaultChecked />
                      </div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="fw-semibold">Marketing Updates</span>
                      <div className="form-check form-switch">
                        <input className="form-check-input" type="checkbox" />
                      </div>
                    </div>
                    <hr />
                    <h6 className="fw-bold text-dark mb-3">Danger Zone</h6>
                    <button className="btn btn-outline-danger w-100">
                      <i className="fas fa-trash me-2"></i>Delete Account
                    </button>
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

export default CustomerDashboard;