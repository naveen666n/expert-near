import React, { useState, useEffect } from 'react';
import { UserType } from '../types/user';

interface LandingPageProps {
  onRoleSelect: (role: UserType) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onRoleSelect }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const services = [
    {
      icon: "🏠",
      title: "Home Services",
      description: "Cleaning, plumbing, electrical repairs",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: "⚡",
      title: "Quick Fixes",
      description: "Appliance repairs, installations", 
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: "🔧",
      title: "Professional Services",
      description: "Expert consultations, technical support",
      color: "from-green-500 to-teal-500"
    },
    {
      icon: "📱",
      title: "Digital Services",
      description: "Tech support, software assistance",
      color: "from-orange-500 to-red-500"
    }
  ];

  const features = [
    {
      icon: "⚡",
      title: "Instant Booking",
      description: "Book services in seconds with our easy-to-use platform"
    },
    {
      icon: "🔍",
      title: "Verified Experts",
      description: "All professionals are background-checked and verified"
    },
    {
      icon: "💰",
      title: "Fair Pricing",
      description: "Transparent pricing with no hidden charges"
    },
    {
      icon: "📍",
      title: "Local Service",
      description: "Connect with nearby professionals in your area"
    }
  ];

  const roleCards = [
    {
      role: UserType.CUSTOMER,
      title: "I need a service",
      subtitle: "Book trusted professionals",
      description: "Find and hire verified experts for all your service needs",
      icon: "👤",
      color: "from-blue-600 to-blue-700",
      hoverColor: "hover:from-blue-700 hover:to-blue-800",
      features: ["Book instantly", "Track progress", "Secure payments", "Rate & review"]
    },
    {
      role: UserType.EXPERT,
      title: "I'm a professional",
      subtitle: "Grow your business", 
      description: "Join our platform and connect with customers who need your skills",
      icon: "👨‍🔧",
      color: "from-green-600 to-green-700",
      hoverColor: "hover:from-green-700 hover:to-green-800",
      features: ["Flexible schedule", "Secure payments", "Build reputation", "Grow clientele"]
    },
    {
      role: UserType.ADMIN,
      title: "Administrator",
      subtitle: "Manage platform",
      description: "Access administrative controls and platform management tools",
      icon: "⚙️",
      color: "from-purple-600 to-purple-700", 
      hoverColor: "hover:from-purple-700 hover:to-purple-800",
      features: ["User management", "Analytics", "Platform control", "System monitoring"]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-purple-600/5 to-green-600/5"></div>
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent"></div>
        
        {/* Header */}
        <header className="relative z-10 px-6 py-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">EN</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Expert Near</h1>
                <p className="text-sm text-gray-600">Local services, trusted experts</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#services" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">Services</a>
              <a href="#how-it-works" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">How it Works</a>
              <a href="#about" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">About</a>
            </div>
          </div>
        </header>

        {/* Hero Content */}
        <div className={`relative z-10 px-6 py-20 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-8 leading-tight">
              Your Trusted
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 bg-clip-text text-transparent"> Local Experts</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              Connect with verified professionals in your area. From home repairs to digital services, 
              get quality work done by trusted experts near you.
            </p>

            {/* Service Categories Preview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
              {services.map((service, index) => (
                <div 
                  key={index}
                  className={`bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 border border-white/20`}
                  style={{
                    animationDelay: `${index * 100}ms`,
                    animation: isVisible ? 'fadeInUp 0.8s ease-out forwards' : 'none'
                  }}
                >
                  <div className={`w-12 h-12 bg-gradient-to-r ${service.color} rounded-xl flex items-center justify-center text-2xl mb-4 mx-auto shadow-lg`}>
                    {service.icon}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{service.title}</h3>
                  <p className="text-sm text-gray-600">{service.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Role Selection Section */}
      <div className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Choose Your Role</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Select how you'd like to use Expert Near to get started with your personalized experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {roleCards.map((card, index) => (
              <div 
                key={card.role}
                className={`group bg-white rounded-2xl shadow-xl hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 overflow-hidden border border-gray-100 cursor-pointer`}
                onClick={() => onRoleSelect(card.role)}
                style={{
                  animationDelay: `${index * 150}ms`,
                  animation: isVisible ? 'fadeInUp 0.8s ease-out forwards' : 'none'
                }}
              >
                {/* Card Header */}
                <div className={`bg-gradient-to-r ${card.color} p-8 text-white relative overflow-hidden`}>
                  <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
                    <div className="text-8xl transform rotate-12">{card.icon}</div>
                  </div>
                  <div className="relative z-10">
                    <div className="text-5xl mb-4">{card.icon}</div>
                    <h3 className="text-2xl font-bold mb-2">{card.title}</h3>
                    <p className="text-lg opacity-90">{card.subtitle}</p>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-8">
                  <p className="text-gray-600 mb-6 leading-relaxed">{card.description}</p>
                  
                  <div className="space-y-3 mb-8">
                    {card.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center space-x-3">
                        <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                          <svg className="w-3 h-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <span className="text-gray-700 font-medium">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <button className={`w-full bg-gradient-to-r ${card.color} ${card.hoverColor} text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform group-hover:scale-105 shadow-lg hover:shadow-xl`}>
                    Get Started
                    <svg className="w-5 h-5 ml-2 inline-block group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Why Choose Expert Near?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We make connecting with local professionals simple, safe, and reliable
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-white rounded-xl p-8 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 text-center"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: isVisible ? 'fadeInUp 0.8s ease-out forwards' : 'none'
                }}
              >
                <div className="text-4xl mb-6">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-4 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">EN</span>
            </div>
            <span className="text-xl font-bold">Expert Near</span>
          </div>
          <p className="text-gray-400 mb-6">
            Connecting communities with trusted local professionals since 2024
          </p>
          <div className="flex justify-center space-x-8 text-sm text-gray-400">
            <a href="#privacy" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#terms" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact Us</a>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;