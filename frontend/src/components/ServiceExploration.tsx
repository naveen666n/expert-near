import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { servicesAPI } from '../services/servicesApi';

interface Service {
  id: string;
  name: string;
  description: string;
  price: string;
  rating: number;
  features: string[];
  image?: string;
}

interface Category {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  serviceCount?: number;
}

const ServiceExploration: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check authentication status
    const token = localStorage.getItem('accessToken');
    const user = localStorage.getItem('user');
    setIsLoggedIn(!!token && !!user);

    // Load category and services
    const loadCategoryAndServices = async () => {
      if (!categoryId) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Get all categories first to find the selected one
        const categories = await servicesAPI.getServiceCategories();
        const category = categories.find(cat => cat.id === categoryId || cat.slug === categoryId);
        
        if (category) {
          setSelectedCategory(category);
          
          // Get services for this category
          const servicesResponse = await servicesAPI.getServices({ category: categoryId });
          setServices(servicesResponse.services || []);
        } else {
          setError('Category not found');
        }
      } catch (err) {
        console.error('Failed to load category and services:', err);
        setError('Failed to load services. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadCategoryAndServices();
  }, [categoryId]);

  const handleBookService = (serviceId: string) => {
    if (isLoggedIn) {
      // Navigate to booking page
      navigate(`/booking/${serviceId}`, { 
        state: { 
          categoryId,
          serviceId,
          returnUrl: `/services/${categoryId}`
        }
      });
    } else {
      // Navigate to home page
      navigate('/', { 
        state: { 
          message: 'Please login or register to book services',
          scrollTo: 'auth-section'
        }
      });
    }
  };

  const handleExploreAll = () => {
    navigate('/services');
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        padding: '20px', 
        textAlign: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #312e81 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white'
      }}>
        <div>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
          <h2>Loading Services...</h2>
          <p>Please wait while we fetch the latest services for you.</p>
        </div>
      </div>
    );
  }

  if (error || !selectedCategory) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        padding: '20px', 
        textAlign: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #312e81 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white'
      }}>
        <div>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❌</div>
          <h1>{error || 'Service Category Not Found'}</h1>
          <p style={{ marginBottom: '2rem' }}>We couldn't find the requested service category.</p>
          <button 
            onClick={handleExploreAll}
            style={{
              background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)',
              color: 'white',
              padding: '1rem 2rem',
              borderRadius: '0.75rem',
              border: 'none',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            🔍 Explore All Services
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #312e81 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Hero Header */}
      <div style={{ position: 'relative', zIndex: 10, paddingTop: '5rem', paddingBottom: '3rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem', textAlign: 'center' }}>
          
          {/* Back Navigation */}
          <div style={{ marginBottom: '2rem' }}>
            <button
              onClick={handleExploreAll}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'white',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                backdropFilter: 'blur(10px)'
              }}
            >
              ← Back to All Services
            </button>
          </div>

          {/* Category Icon & Title */}
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{selectedCategory.icon}</div>
          <h1 style={{ 
            fontSize: '3rem', 
            fontWeight: 'bold', 
            color: 'white', 
            marginBottom: '1rem',
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}>
            {selectedCategory.title}
          </h1>
          <p style={{ 
            fontSize: '1.2rem', 
            color: 'rgba(255, 255, 255, 0.8)', 
            marginBottom: '2rem',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            {selectedCategory.description}
          </p>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '1rem',
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '1rem',
              padding: '1rem',
              color: 'white'
            }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{services.length}</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Services</div>
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '1rem',
              padding: '1rem',
              color: 'white'
            }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>4.9★</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Rating</div>
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '1rem',
              padding: '1rem',
              color: 'white'
            }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>24/7</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Support</div>
            </div>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div style={{ position: 'relative', zIndex: 10, padding: '0 1rem 5rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: '2rem',
          maxWidth: '1400px',
          margin: '0 auto'
        }}>
          {services.map((service) => (
            <div
              key={service.id}
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: '1.5rem',
                padding: '2rem',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                transition: 'all 0.3s ease',
                position: 'relative' as const,
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 25px 50px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.1)';
              }}
            >
              {/* Premium Badge */}
              <div style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)',
                color: 'white',
                padding: '0.25rem 0.75rem',
                borderRadius: '1rem',
                fontSize: '0.75rem',
                fontWeight: 'bold'
              }}>
                PREMIUM
              </div>

              {/* Service Info */}
              <h3 style={{ 
                fontSize: '1.5rem', 
                fontWeight: 'bold', 
                color: '#1f2937', 
                marginBottom: '1rem' 
              }}>
                {service.name}
              </h3>
              <p style={{ 
                color: '#6b7280', 
                marginBottom: '1.5rem',
                lineHeight: '1.6'
              }}>
                {service.description}
              </p>

              {/* Price and Rating */}
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '1.5rem'
              }}>
                <div style={{ 
                  fontSize: '1.25rem', 
                  fontWeight: 'bold', 
                  color: '#059669' 
                }}>
                  {service.price}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <span style={{ color: '#f59e0b' }}>★</span>
                  <span style={{ color: '#6b7280', fontWeight: '600' }}>({service.rating})</span>
                </div>
              </div>

              {/* Features */}
              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ fontWeight: 'bold', color: '#1f2937', marginBottom: '1rem' }}>
                  Key Features:
                </h4>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '0.5rem'
                }}>
                  {service.features.map((feature, index) => (
                    <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)',
                        borderRadius: '50%'
                      }}></div>
                      <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  onClick={() => handleBookService(service.id)}
                  style={{
                    flex: 1,
                    background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)',
                    color: 'white',
                    padding: '1rem 2rem',
                    borderRadius: '0.75rem',
                    border: 'none',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    fontSize: '1rem'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.05)';
                    e.currentTarget.style.boxShadow = '0 10px 25px rgba(59, 130, 246, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {isLoggedIn ? '🚀 Book Now' : '🏠 Go Home to Login'}
                </button>
                <button
                  style={{
                    padding: '1rem',
                    border: '2px solid #d1d5db',
                    borderRadius: '0.75rem',
                    background: 'transparent',
                    color: '#6b7280',
                    cursor: 'pointer',
                    fontWeight: '600',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#9ca3af';
                    e.currentTarget.style.background = '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#d1d5db';
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  📋
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div style={{ 
          marginTop: '4rem', 
          textAlign: 'center',
          maxWidth: '800px',
          margin: '4rem auto 0'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '2rem',
            padding: '3rem',
            color: 'white'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✨</div>
            <h3 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>
              Need Something Custom?
            </h3>
            <p style={{ marginBottom: '2rem', opacity: 0.9, lineHeight: '1.6' }}>
              Our elite team can craft bespoke solutions tailored to your unique requirements.
            </p>
            <button
              style={{
                background: 'linear-gradient(45deg, #f59e0b, #f97316)',
                color: 'white',
                padding: '1rem 2rem',
                borderRadius: '1rem',
                border: 'none',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: '1.1rem',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              🎯 Request Custom Quote
            </button>
          </div>
        </div>

        {/* Auth CTA for non-logged users */}
        {!isLoggedIn && (
          <div style={{ 
            marginTop: '3rem', 
            maxWidth: '600px', 
            margin: '3rem auto 0'
          }}>
            <div style={{
              background: 'rgba(59, 130, 246, 0.2)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '1rem',
              padding: '2rem',
              textAlign: 'center',
              color: 'white'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🔐</div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                Ready to Get Started?
              </h4>
              <p style={{ marginBottom: '1.5rem', opacity: 0.9 }}>
                Join thousands of satisfied customers. Create your account to book premium services.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button
                  onClick={() => navigate('/')}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  🏠 Go Home
                </button>
                <button
                  onClick={() => navigate('/login')}
                  style={{
                    background: 'white',
                    border: 'none',
                    color: '#1f2937',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  ⚡ Login Now
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceExploration;