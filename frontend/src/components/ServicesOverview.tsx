import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { servicesAPI, ServiceCategory } from '../services/servicesApi';
import ExpertNearLogo from './ExpertNearLogo';

const ServicesOverview: React.FC = () => {
  const navigate = useNavigate();
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleCategoryClick = (categoryId: string) => {
    navigate(`/services/${categoryId}`);
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  const handleBookService = () => {
    navigate('/booking');
  };

  // Load service categories from API
  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        setError(null);
        const categories = await servicesAPI.getServiceCategories();
        setServiceCategories(categories);
      } catch (err) {
        console.error('Failed to load service categories:', err);
        setError('Failed to load service categories. Please try again.');
        // Keep the error state but still show fallback data
        const fallbackCategories = await servicesAPI.getServiceCategories(); // This will use fallback
        setServiceCategories(fallbackCategories);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const getServiceCategoryGradient = (categoryId: string) => {
    const gradients = {
      'premium-home': 'linear-gradient(135deg, #3b82f6 0%, #1e40af 50%, #1e3a8a 100%)',
      'instant-pro': 'linear-gradient(135deg, #f59e0b 0%, #dc2626 50%, #991b1b 100%)',
      'strategic-consulting': 'linear-gradient(135deg, #10b981 0%, #047857 50%, #064e3b 100%)',
      'technical-audits': 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 50%, #5b21b6 100%)',
      'digital-elite': 'linear-gradient(135deg, #6366f1 0%, #4338ca 50%, #3730a3 100%)'
    };
    return gradients[categoryId] || 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)';
  };

  return (
    <div className="min-vh-100 position-relative overflow-hidden" style={{
      background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 25%, #2d1b69 50%, #1e3a8a 75%, #0c4a6e 100%)',
      backgroundSize: '400% 400%',
      animation: 'gradientShift 15s ease infinite'
    }}>
      {/* Enhanced Animated Background */}
      <div className="position-absolute top-0 start-0 w-100 h-100" style={{zIndex: -1}}>
        {/* Primary orbs */}
        <div className="position-absolute" style={{
          top: '15%', left: '8%', width: '500px', height: '500px', 
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.4) 0%, rgba(139, 92, 246, 0.3) 40%, rgba(236, 72, 153, 0.2) 70%, transparent 100%)', 
          borderRadius: '50%', 
          filter: 'blur(60px)', 
          animation: 'floatAnimation 12s ease-in-out infinite',
          mixBlendMode: 'screen'
        }}></div>
        
        <div className="position-absolute" style={{
          top: '-5%', right: '10%', width: '450px', height: '450px', 
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.4) 0%, rgba(34, 197, 94, 0.3) 40%, rgba(14, 165, 233, 0.2) 70%, transparent 100%)', 
          borderRadius: '50%', 
          filter: 'blur(55px)', 
          animation: 'floatAnimation 15s ease-in-out infinite reverse',
          mixBlendMode: 'screen'
        }}></div>
        
        <div className="position-absolute" style={{
          bottom: '10%', left: '25%', width: '400px', height: '400px', 
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.35) 0%, rgba(79, 70, 229, 0.25) 50%, rgba(59, 130, 246, 0.15) 80%, transparent 100%)', 
          borderRadius: '50%', 
          filter: 'blur(50px)', 
          animation: 'floatAnimation 18s ease-in-out infinite',
          mixBlendMode: 'screen'
        }}></div>
        
        {/* Secondary accent orbs */}
        <div className="position-absolute" style={{
          top: '60%', right: '5%', width: '300px', height: '300px', 
          background: 'radial-gradient(circle, rgba(245, 158, 11, 0.3) 0%, rgba(251, 191, 36, 0.2) 60%, transparent 100%)', 
          borderRadius: '50%', 
          filter: 'blur(40px)', 
          animation: 'floatAnimation 20s ease-in-out infinite reverse',
          mixBlendMode: 'screen'
        }}></div>
        
        <div className="position-absolute" style={{
          bottom: '40%', right: '45%', width: '250px', height: '250px', 
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, rgba(6, 182, 212, 0.15) 70%, transparent 100%)', 
          borderRadius: '50%', 
          filter: 'blur(35px)', 
          animation: 'floatAnimation 14s ease-in-out infinite',
          mixBlendMode: 'screen'
        }}></div>
        
        {/* Subtle grid pattern overlay */}
        <div className="position-absolute top-0 start-0 w-100 h-100" style={{
          backgroundImage: `
            radial-gradient(circle at 25px 25px, rgba(255,255,255,0.02) 2px, transparent 0),
            linear-gradient(to right, rgba(255,255,255,0.01) 1px, transparent 0),
            linear-gradient(to bottom, rgba(255,255,255,0.01) 1px, transparent 0)
          `,
          backgroundSize: '50px 50px',
          opacity: 0.3
        }}></div>
      </div>

      {/* Hero Header Section */}
      <div className="position-relative py-5" style={{zIndex: 10, paddingTop: '5rem', paddingBottom: '4rem'}}>
        <div className="container px-4">
          <div className="text-center">
            {/* Navigation Breadcrumb */}
            <div className="mb-5">
              <div className="d-flex justify-content-center gap-3 align-items-center flex-wrap">
                <button
                  onClick={handleBackToHome}
                  className="d-inline-flex align-items-center gap-2 text-white hover-premium"
                  style={{
                    opacity: '0.9', 
                    transition: 'all 0.3s ease',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '2rem',
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    fontSize: '0.95rem',
                    fontWeight: '500'
                  }}
                >
                  <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{transition: 'transform 0.3s ease'}}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Home
                </button>
                
                <button
                  onClick={handleBookService}
                  className="d-inline-flex align-items-center gap-2 text-white hover-premium fw-bold"
                  style={{
                    transition: 'all 0.3s ease',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '2rem',
                    background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 8px 25px rgba(59, 130, 246, 0.3)',
                    fontSize: '0.95rem',
                    fontWeight: '600'
                  }}
                >
                  <span>🚀</span>
                  Quick Book Service
                </button>
              </div>
            </div>

            {/* Main Hero */}
            <div className="mb-5">
              <div className="d-inline-flex align-items-center justify-content-center mx-auto mb-4 float-animation" style={{
                width: '100px', 
                height: '100px',
                background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
                borderRadius: '2rem',
                boxShadow: '0 20px 60px rgba(59, 130, 246, 0.4), 0 0 100px rgba(139, 92, 246, 0.3)',
                border: '2px solid rgba(255, 255, 255, 0.2)'
              }}>
                <span style={{fontSize: '2.5rem', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))'}}>🎯</span>
              </div>
              <h1 className="display-premium mb-4" style={{
                fontSize: 'clamp(3.5rem, 10vw, 7rem)', 
                fontWeight: '900',
                background: 'linear-gradient(135deg, #ffffff 0%, #e2e8f0 50%, #cbd5e1 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                textShadow: '0 0 40px rgba(255,255,255,0.3)',
                letterSpacing: '-0.02em',
                lineHeight: '1.1'
              }}>
                Premium Services
              </h1>
              <p className="lead mx-auto mb-5" style={{
                maxWidth: '900px', 
                color: 'rgba(255, 255, 255, 0.85)', 
                fontSize: 'clamp(1.2rem, 3vw, 1.6rem)',
                fontWeight: '400',
                lineHeight: '1.6',
                textShadow: '0 2px 10px rgba(0,0,0,0.3)'
              }}>
                Discover our comprehensive ecosystem of elite professional services, 
                designed to elevate your business and exceed your expectations
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Services Categories Grid */}
      <div className="position-relative container px-4 pb-5" style={{zIndex: 10}}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
            gap: '2.5rem',
            maxWidth: '1400px',
            margin: '0 auto',
            padding: '0 1rem'
          }}
        >
          {serviceCategories.map((category) => (
            <div
              key={category.id}
              className="position-relative"
              style={{cursor: 'pointer'}}
              onClick={() => handleCategoryClick(category.id)}
              onMouseEnter={() => setHoveredCategory(category.id)}
              onMouseLeave={() => setHoveredCategory(null)}
            >
              {/* Premium Category Card */}
              <div className="overflow-hidden hover-premium position-relative" style={{
                background: 'rgba(15, 15, 35, 0.6)',
                backdropFilter: 'blur(25px)',
                borderRadius: '2rem',
                boxShadow: hoveredCategory === category.id 
                  ? '0 30px 80px rgba(0, 0, 0, 0.3), 0 0 100px rgba(59, 130, 246, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                  : '0 20px 60px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
                border: hoveredCategory === category.id
                  ? '2px solid rgba(59, 130, 246, 0.4)'
                  : '1px solid rgba(255, 255, 255, 0.1)',
                transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: hoveredCategory === category.id ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
                padding: '2rem'
              }}>
                
                {/* Dynamic Gradient Overlay */}
                <div className="position-absolute top-0 end-0" style={{
                  width: '200px', 
                  height: '200px', 
                  background: getServiceCategoryGradient(category.id),
                  opacity: hoveredCategory === category.id ? '0.25' : '0.08', 
                  transition: 'opacity 0.8s ease', 
                  borderRadius: '0 2rem 0 100%',
                  filter: 'blur(20px)',
                  mixBlendMode: 'screen'
                }}></div>
                
                {/* Premium Badge */}
                <div className="position-absolute top-0 end-0 m-4" style={{zIndex: 10}}>
                  <div className="text-white small fw-bold px-3 py-2 rounded-pill float-animation" style={{
                    background: getServiceCategoryGradient(category.id),
                    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.3)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    fontSize: '0.75rem',
                    letterSpacing: '0.5px'
                  }}>
                    ✨ ELITE
                  </div>
                </div>

                {/* Category Header */}
                <div className="text-center mb-4">
                  <div className="d-inline-flex align-items-center justify-content-center mx-auto mb-4 position-relative" style={{
                    width: '90px', 
                    height: '90px',
                    background: getServiceCategoryGradient(category.id),
                    borderRadius: '1.75rem',
                    transform: hoveredCategory === category.id ? 'scale(1.15) rotate(12deg)' : 'scale(1)', 
                    transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: hoveredCategory === category.id 
                      ? '0 20px 50px rgba(0, 0, 0, 0.3), 0 0 80px rgba(59, 130, 246, 0.4)'
                      : '0 10px 30px rgba(0, 0, 0, 0.2)',
                    border: '2px solid rgba(255, 255, 255, 0.2)'
                  }}>
                    <span style={{fontSize: '2.2rem', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))'}}>{category.icon}</span>
                    {hoveredCategory === category.id && (
                      <div className="position-absolute top-0 start-0 w-100 h-100" style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '1.75rem',
                        animation: 'glowPulse 2s infinite'
                      }}></div>
                    )}
                  </div>
                  <h3 className="heading-premium mb-3" style={{
                    fontSize: '1.85rem', 
                    fontWeight: '800', 
                    background: hoveredCategory === category.id 
                      ? 'linear-gradient(135deg, #ffffff 0%, #e2e8f0 100%)'
                      : 'linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    transition: 'all 0.3s ease',
                    textShadow: hoveredCategory === category.id ? '0 0 30px rgba(255,255,255,0.5)' : 'none',
                    letterSpacing: '-0.01em'
                  }}>
                    {category.title}
                  </h3>
                  <p className="text-white mb-4" style={{
                    fontSize: '1.1rem', 
                    lineHeight: '1.7',
                    opacity: '0.85',
                    fontWeight: '400'
                  }}>{category.description}</p>
                </div>

                {/* Services Preview Grid */}
                <div className="mb-4">
                  <h4 className="fw-bold text-white mb-3" style={{fontSize: '1.1rem', opacity: '0.9'}}>Services Available</h4>
                  <div className="d-flex align-items-center gap-2 p-3 rounded-3" style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px dashed rgba(255, 255, 255, 0.2)'
                  }}>
                    <div className="bg-white rounded-circle" style={{
                      width: '12px', 
                      height: '12px', 
                      flexShrink: 0,
                      opacity: 0.6
                    }}></div>
                    <span className="text-white small fw-medium" style={{opacity: '0.8'}}>
                      {category.serviceCount || 0} premium services available
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                <div className="mb-4">
                  <button
                    className="text-white w-100 fw-bold py-3 rounded-4 border-0"
                    style={{
                      fontSize: '1.15rem',
                      background: getServiceCategoryGradient(category.id),
                      transform: hoveredCategory === category.id ? 'translateY(-2px) scale(1.03)' : 'translateY(0) scale(1)',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      boxShadow: hoveredCategory === category.id 
                        ? '0 15px 40px rgba(0, 0, 0, 0.3), 0 0 50px rgba(59, 130, 246, 0.4)'
                        : '0 8px 25px rgba(0, 0, 0, 0.2)',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    <span style={{position: 'relative', zIndex: 2}}>
                      🚀 Explore {category.title}
                    </span>
                    {hoveredCategory === category.id && (
                      <div className="position-absolute top-0 start-0 w-100 h-100" style={{
                        background: 'rgba(255, 255, 255, 0.1)',
                        animation: 'gradientShift 2s ease infinite'
                      }}></div>
                    )}
                  </button>
                </div>

                {/* Stats Row */}
                <div className="d-flex justify-content-between align-items-center pt-3 border-top" style={{
                  borderColor: 'rgba(255, 255, 255, 0.15)'
                }}>
                  <div className="text-center">
                    <div className="fw-bold text-white mb-1" style={{fontSize: '1.1rem'}}>{category.services?.length || 0}</div>
                    <div className="text-white small" style={{opacity: '0.7', fontSize: '0.8rem'}}>Services</div>
                  </div>
                  <div className="text-center">
                    <div className="d-flex align-items-center gap-1 justify-content-center mb-1">
                      <svg width="14" height="14" className="text-warning" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="small fw-bold text-white">
                        {category.services && category.services.length > 0 
                          ? (category.services.reduce((acc, service) => acc + (service.rating || 0), 0) / category.services.length).toFixed(1)
                          : '0.0'}
                      </span>
                    </div>
                    <div className="text-white small" style={{opacity: '0.7', fontSize: '0.8rem'}}>Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="fw-bold text-white mb-1" style={{
                      fontSize: '1.1rem',
                      color: '#10b981'
                    }}>24/7</div>
                    <div className="text-white small" style={{opacity: '0.7', fontSize: '0.8rem'}}>Available</div>
                  </div>
                </div>

                {/* Enhanced Hover Effect Indicator */}
                <div className="mt-3 rounded-pill position-relative" style={{
                  height: '6px', 
                  background: hoveredCategory === category.id 
                    ? getServiceCategoryGradient(category.id)
                    : 'rgba(255, 255, 255, 0.1)', 
                  opacity: hoveredCategory === category.id ? '1' : '0.3',
                  transition: 'all 0.6s ease',
                  boxShadow: hoveredCategory === category.id ? '0 0 20px rgba(59, 130, 246, 0.5)' : 'none'
                }}>
                  {hoveredCategory === category.id && (
                    <div className="position-absolute top-0 start-0 w-100 h-100 rounded-pill" style={{
                      background: 'rgba(255, 255, 255, 0.2)',
                      animation: 'gradientShift 3s ease infinite'
                    }}></div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Global Statistics Section */}
        <div className="mt-5 mb-4">
          <div className="text-center mb-4">
            <h2 className="heading-premium text-white mb-3" style={{
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #ffffff 0%, #e2e8f0 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.01em'
            }}>
              Platform Performance
            </h2>
            <p className="text-white mx-auto" style={{
              maxWidth: '600px',
              opacity: '0.8',
              fontSize: '1.1rem',
              lineHeight: '1.6'
            }}>
              See why thousands of professionals and customers trust Expert Near
            </p>
          </div>
          
          <div className="row g-4 justify-content-center" style={{maxWidth: '1000px', margin: '0 auto'}}>
            <div className="col-6 col-md-3">
              <div className="text-center hover-premium" style={{
                background: 'rgba(59, 130, 246, 0.15)',
                backdropFilter: 'blur(20px)',
                padding: '2rem 1.5rem',
                borderRadius: '1.5rem',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                boxShadow: '0 8px 32px rgba(59, 130, 246, 0.2)',
                transition: 'all 0.4s ease'
              }}>
                <div className="fw-bold text-white mb-2" style={{
                  fontSize: '2.5rem',
                  background: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 30px rgba(59, 130, 246, 0.5)'
                }}>
                  {serviceCategories.reduce((acc, cat) => acc + (cat.serviceCount || 0), 0)}+
                </div>
                <div className="text-white fw-medium" style={{opacity: '0.9', letterSpacing: '0.5px', fontSize: '0.95rem'}}>Total Services</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="text-center hover-premium" style={{
                background: 'rgba(139, 92, 246, 0.15)',
                backdropFilter: 'blur(20px)',
                padding: '2rem 1.5rem',
                borderRadius: '1.5rem',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                boxShadow: '0 8px 32px rgba(139, 92, 246, 0.2)',
                transition: 'all 0.4s ease'
              }}>
                <div className="fw-bold text-white mb-2" style={{
                  fontSize: '2.5rem',
                  background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 30px rgba(139, 92, 246, 0.5)'
                }}>5</div>
                <div className="text-white fw-medium" style={{opacity: '0.9', letterSpacing: '0.5px', fontSize: '0.95rem'}}>Categories</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="text-center hover-premium" style={{
                background: 'rgba(245, 158, 11, 0.15)',
                backdropFilter: 'blur(20px)',
                padding: '2rem 1.5rem',
                borderRadius: '1.5rem',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                boxShadow: '0 8px 32px rgba(245, 158, 11, 0.2)',
                transition: 'all 0.4s ease'
              }}>
                <div className="fw-bold text-white mb-2" style={{
                  fontSize: '2.5rem',
                  background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 30px rgba(245, 158, 11, 0.5)'
                }}>4.9★</div>
                <div className="text-white fw-medium" style={{opacity: '0.9', letterSpacing: '0.5px', fontSize: '0.95rem'}}>Avg Rating</div>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <div className="text-center hover-premium" style={{
                background: 'rgba(16, 185, 129, 0.15)',
                backdropFilter: 'blur(20px)',
                padding: '2rem 1.5rem',
                borderRadius: '1.5rem',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                boxShadow: '0 8px 32px rgba(16, 185, 129, 0.2)',
                transition: 'all 0.4s ease'
              }}>
                <div className="fw-bold text-white mb-2" style={{
                  fontSize: '2.5rem',
                  background: 'linear-gradient(135deg, #10b981, #34d399)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 30px rgba(16, 185, 129, 0.5)'
                }}>24/7</div>
                <div className="text-white fw-medium" style={{opacity: '0.9', letterSpacing: '0.5px', fontSize: '0.95rem'}}>Support</div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Call to Action Section */}
        <div className="mt-5 text-center" style={{maxWidth: '1300px', margin: '4rem auto 0'}}>
          <div className="position-relative p-5 hover-premium" style={{
            background: 'rgba(15, 15, 35, 0.8)',
            backdropFilter: 'blur(30px)',
            borderRadius: '2.5rem',
            boxShadow: '0 30px 80px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            overflow: 'hidden'
          }}>
            {/* Background gradient overlay */}
            <div className="position-absolute top-0 start-0 w-100 h-100" style={{
              background: 'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.1) 50%, transparent 100%)',
              mixBlendMode: 'screen'
            }}></div>
            
            <div className="position-relative" style={{zIndex: 2}}>
              <div className="mb-5">
                <div className="d-inline-flex align-items-center justify-content-center mx-auto mb-4 position-relative" style={{
                  width: '120px',
                  height: '120px',
                  background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
                  borderRadius: '2.5rem',
                  boxShadow: '0 20px 60px rgba(59, 130, 246, 0.4), 0 0 120px rgba(139, 92, 246, 0.3)',
                  border: '3px solid rgba(255, 255, 255, 0.2)',
                  animation: 'floatAnimation 8s ease-in-out infinite'
                }}>
                  <span style={{fontSize: '3.5rem', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.4))'}}>🌟</span>
                </div>
                
                <h3 className="heading-premium mb-4" style={{
                  fontSize: 'clamp(2.5rem, 6vw, 4rem)', 
                  fontWeight: '900',
                  background: 'linear-gradient(135deg, #ffffff 0%, #e2e8f0 50%, #cbd5e1 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 0 50px rgba(255,255,255,0.3)',
                  letterSpacing: '-0.02em'
                }}>
                  Why Choose Expert Near?
                </h3>
                
                <p className="text-white lead mb-5 mx-auto" style={{
                  maxWidth: '800px', 
                  opacity: '0.9', 
                  fontSize: 'clamp(1.2rem, 3vw, 1.4rem)',
                  lineHeight: '1.7',
                  fontWeight: '300'
                }}>
                  Experience the pinnacle of professional services with our elite ecosystem of verified experts
                </p>
              </div>
              
              <div className="row g-5 mb-5">
                {[
                  { icon: '🛡️', title: 'Elite Verification', desc: 'Rigorous 12-point verification process ensures only the top 1% of professionals join our platform', gradient: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' },
                  { icon: '⚡', title: 'Lightning Fast', desc: 'AI-powered matching connects you with the perfect expert in under 60 seconds', gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' },
                  { icon: '💎', title: 'Premium Guarantee', desc: '100% satisfaction guarantee with white-glove service and unlimited revisions', gradient: 'linear-gradient(135deg, #f59e0b 0%, #dc2626 100%)' }
                ].map((feature, index) => (
                  <div key={index} className="col-12 col-md-4 text-center">
                    <div className="d-inline-flex align-items-center justify-content-center mx-auto mb-4 hover-premium position-relative" style={{
                      width: '80px', 
                      height: '80px',
                      background: feature.gradient,
                      borderRadius: '2rem',
                      boxShadow: '0 15px 40px rgba(0, 0, 0, 0.2)',
                      border: '2px solid rgba(255, 255, 255, 0.2)',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}>
                      <span style={{fontSize: '2rem', filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.3))'}}>{feature.icon}</span>
                    </div>
                    <h4 className="fw-bold text-white mb-3" style={{fontSize: '1.3rem'}}>{feature.title}</h4>
                    <p className="text-white" style={{
                      opacity: '0.85', 
                      lineHeight: '1.7',
                      fontSize: '1rem'
                    }}>
                      {feature.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-top" style={{borderColor: 'rgba(255, 255, 255, 0.15)'}}>
                <button
                  onClick={handleBackToHome}
                  className="text-white fw-bold px-6 py-4 rounded-4 border-0 position-relative overflow-hidden"
                  style={{
                    fontSize: '1.2rem',
                    background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 50%, #ec4899 100%)',
                    boxShadow: '0 15px 40px rgba(59, 130, 246, 0.4)',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                    padding: '1rem 2.5rem'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px) scale(1.05)';
                    e.currentTarget.style.boxShadow = '0 25px 60px rgba(59, 130, 246, 0.5)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.boxShadow = '0 15px 40px rgba(59, 130, 246, 0.4)';
                  }}
                >
                  <span style={{position: 'relative', zIndex: 2}}>
                    🏠 Return Home
                  </span>
                  <div className="position-absolute top-0 start-0 w-100 h-100" style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                    transform: 'translateX(-100%)',
                    transition: 'transform 0.6s ease'
                  }}></div>
                </button>
              </div>

              {/* Logo Footer */}
              <div className="mt-5 pt-4 border-top" style={{borderColor: 'rgba(255, 255, 255, 0.1)'}}>
                <ExpertNearLogo 
                  size={48} 
                  variant="white" 
                  showText={true} 
                  animated={false}
                  className="mx-auto justify-content-center" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServicesOverview;