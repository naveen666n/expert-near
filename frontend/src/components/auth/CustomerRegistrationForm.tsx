import React, { useState } from 'react';
import newAuthService, { CustomerRegistrationData } from '../../services/authService.new';

interface CustomerRegistrationFormProps {
  onSuccess: (message: string) => void;
  onError: (error: string) => void;
}

const CustomerRegistrationForm: React.FC<CustomerRegistrationFormProps> = ({
  onSuccess,
  onError
}) => {
  const [step, setStep] = useState<'basic' | 'location' | 'preferences' | 'verification'>('basic');
  const [isLoading, setIsLoading] = useState(false);
  
  // Form data state
  const [formData, setFormData] = useState<CustomerRegistrationData>({
    // Basic Information
    first_name: '',
    last_name: '',
    email: '',
    mobile: '',
    password: '',
    role: 'customer',
    
    // Location Information
    country: 'India',
    state: '',
    mandal: '',
    village: '',
    pincode: '',
    
    // Customer Specific Information
    interested_services: [],
    service_categories: []
  });

  const [confirmPassword, setConfirmPassword] = useState('');
  const [newInterestedService, setNewInterestedService] = useState('');

  // Service categories and related services
  const serviceCategories = {
    'Technology': [
      'Web Development', 'Mobile App Development', 'Software Consulting', 
      'IT Support', 'Database Management', 'Cloud Services', 'Cybersecurity'
    ],
    'Creative Services': [
      'Graphic Design', 'Content Writing', 'Video Production', 'Photography',
      'Logo Design', 'Branding', 'Social Media Content', 'Animation'
    ],
    'Business & Consulting': [
      'Business Consulting', 'Market Research', 'Digital Marketing', 
      'Financial Planning', 'Legal Services', 'HR Consulting', 'Project Management'
    ],
    'Education & Training': [
      'Online Tutoring', 'Language Teaching', 'Professional Training',
      'Skill Development', 'Academic Writing', 'Career Counseling'
    ],
    'Health & Wellness': [
      'Fitness Training', 'Nutrition Consulting', 'Mental Health Support',
      'Yoga & Meditation', 'Healthcare Consulting', 'Wellness Coaching'
    ],
    'Lifestyle & Personal': [
      'Interior Design', 'Fashion Consulting', 'Travel Planning', 
      'Event Planning', 'Personal Shopping', 'Life Coaching'
    ],
    'Home & Services': [
      'Home Improvement', 'Gardening', 'Cooking & Recipes', 
      'Cleaning Services', 'Pet Care', 'Home Organization'
    ],
    'Agriculture & Rural': [
      'Agriculture Consulting', 'Crop Planning', 'Livestock Management',
      'Organic Farming', 'Irrigation Systems', 'Rural Development'
    ]
  };

  // Indian states
  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  const updateFormData = (field: keyof CustomerRegistrationData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleServiceCategory = (category: string) => {
    const newCategories = formData.service_categories.includes(category)
      ? formData.service_categories.filter(c => c !== category)
      : [...formData.service_categories, category];
    
    updateFormData('service_categories', newCategories);

    // If category is removed, also remove related services
    if (!newCategories.includes(category)) {
      const categoryServices = serviceCategories[category as keyof typeof serviceCategories];
      const updatedServices = formData.interested_services.filter(
        service => !categoryServices.includes(service)
      );
      updateFormData('interested_services', updatedServices);
    }
  };

  const toggleInterestedService = (service: string) => {
    const newServices = formData.interested_services.includes(service)
      ? formData.interested_services.filter(s => s !== service)
      : [...formData.interested_services, service];
    
    updateFormData('interested_services', newServices);
  };

  const addCustomInterestedService = () => {
    if (newInterestedService && !formData.interested_services.includes(newInterestedService)) {
      updateFormData('interested_services', [...formData.interested_services, newInterestedService]);
      setNewInterestedService('');
    }
  };

  const removeInterestedService = (service: string) => {
    const updatedServices = formData.interested_services.filter(s => s !== service);
    updateFormData('interested_services', updatedServices);
  };

  const validateBasicInfo = (): boolean => {
    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      onError('Please enter your full name');
      return false;
    }
    
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      onError('Please enter a valid email address');
      return false;
    }
    
    if (!formData.mobile.trim() || !/^\+?[1-9]\d{9,14}$/.test(formData.mobile)) {
      onError('Please enter a valid mobile number');
      return false;
    }
    
    if (formData.password.length < 6) {
      onError('Password must be at least 6 characters long');
      return false;
    }
    
    if (formData.password !== confirmPassword) {
      onError('Passwords do not match');
      return false;
    }
    
    return true;
  };

  const validateLocationInfo = (): boolean => {
    if (!formData.state || !formData.mandal || !formData.village || !formData.pincode) {
      onError('Please fill in all location fields');
      return false;
    }
    
    if (!/^\d{6}$/.test(formData.pincode)) {
      onError('Please enter a valid 6-digit pincode');
      return false;
    }
    
    return true;
  };

  const validatePreferencesInfo = (): boolean => {
    if (formData.service_categories.length === 0) {
      onError('Please select at least one service category');
      return false;
    }
    
    if (formData.interested_services.length === 0) {
      onError('Please select at least one service you are interested in');
      return false;
    }
    
    return true;
  };

  const handleNext = () => {
    if (step === 'basic' && validateBasicInfo()) {
      setStep('location');
    } else if (step === 'location' && validateLocationInfo()) {
      setStep('preferences');
    } else if (step === 'preferences' && validatePreferencesInfo()) {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step === 'location') setStep('basic');
    else if (step === 'preferences') setStep('location');
    else if (step === 'verification') setStep('preferences');
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    
    try {
      const response = await newAuthService.register(formData);
      
      if (response.success) {
        setStep('verification');
        onSuccess(response.message || 'Registration successful! Please check your email for verification.');
      } else {
        onError(response.message || 'Registration failed');
      }
    } catch (error: any) {
      onError(error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100 flex items-center justify-center px-4 py-8">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">👤</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Join as Customer</h1>
          <p className="text-gray-600">
            {step === 'basic' ? 'Enter your basic information' :
             step === 'location' ? 'Tell us your location details' :
             step === 'preferences' ? 'What services are you looking for?' :
             'Verify your email address'}
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              ['basic', 'location', 'preferences', 'verification'].includes(step) 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>1</div>
            <div className={`w-16 h-1 ${step === 'basic' ? 'bg-gray-200' : 'bg-blue-600'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              ['location', 'preferences', 'verification'].includes(step) 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>2</div>
            <div className={`w-16 h-1 ${['basic', 'location'].includes(step) ? 'bg-gray-200' : 'bg-blue-600'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              ['preferences', 'verification'].includes(step) 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>3</div>
            <div className={`w-16 h-1 ${step === 'verification' ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === 'verification' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>✓</div>
          </div>
        </div>

        {/* Basic Information Step */}
        {step === 'basic' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  value={formData.first_name}
                  onChange={(e) => updateFormData('first_name', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={formData.last_name}
                  onChange={(e) => updateFormData('last_name', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => updateFormData('email', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mobile Number *
              </label>
              <input
                type="tel"
                value={formData.mobile}
                onChange={(e) => updateFormData('mobile', e.target.value)}
                placeholder="+91 9876543210"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => updateFormData('password', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* Location Information Step */}
        {step === 'location' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Country *
                </label>
                <select
                  value={formData.country}
                  onChange={(e) => updateFormData('country', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                >
                  <option value="India">India</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State *
                </label>
                <select
                  value={formData.state}
                  onChange={(e) => updateFormData('state', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                >
                  <option value="">Select State</option>
                  {indianStates.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mandal/District *
                </label>
                <input
                  type="text"
                  value={formData.mandal}
                  onChange={(e) => updateFormData('mandal', e.target.value)}
                  placeholder="Enter mandal or district"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Village/City *
                </label>
                <input
                  type="text"
                  value={formData.village}
                  onChange={(e) => updateFormData('village', e.target.value)}
                  placeholder="Enter village or city"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pincode *
              </label>
              <input
                type="text"
                value={formData.pincode}
                onChange={(e) => updateFormData('pincode', e.target.value)}
                placeholder="Enter 6-digit pincode"
                maxLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                required
              />
            </div>
          </div>
        )}

        {/* Service Preferences Step */}
        {step === 'preferences' && (
          <div className="space-y-6">
            {/* Service Categories */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Service Categories * (Select categories you're interested in)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {Object.keys(serviceCategories).map(category => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => toggleServiceCategory(category)}
                    className={`p-4 text-left rounded-lg border-2 transition-colors ${
                      formData.service_categories.includes(category)
                        ? 'bg-blue-50 border-blue-500 text-blue-800'
                        : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300'
                    }`}
                  >
                    <div className="font-medium">{category}</div>
                    <div className="text-sm text-gray-500 mt-1">
                      {serviceCategories[category as keyof typeof serviceCategories].length} services
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Specific Services */}
            {formData.service_categories.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Specific Services * (Select services from your chosen categories)
                </label>
                <div className="space-y-4">
                  {formData.service_categories.map(category => (
                    <div key={category} className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium text-gray-900 mb-3">{category}</h4>
                      <div className="flex flex-wrap gap-2">
                        {serviceCategories[category as keyof typeof serviceCategories].map(service => (
                          <button
                            key={service}
                            type="button"
                            onClick={() => toggleInterestedService(service)}
                            className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                              formData.interested_services.includes(service)
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                            }`}
                          >
                            {service}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Service */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Need a service not listed? Add it here:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newInterestedService}
                  onChange={(e) => setNewInterestedService(e.target.value)}
                  placeholder="Enter custom service"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addCustomInterestedService}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Selected Services Summary */}
            {formData.interested_services.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Selected Services ({formData.interested_services.length}):
                </label>
                <div className="flex flex-wrap gap-2">
                  {formData.interested_services.map(service => (
                    <span key={service} className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {service}
                      <button
                        type="button"
                        onClick={() => removeInterestedService(service)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Verification Step */}
        {step === 'verification' && (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-blue-600 text-2xl">📧</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Check Your Email</h3>
              <p className="text-gray-600">
                We've sent a verification code to {formData.email}. 
                Please check your email and click the verification link to complete your registration.
              </p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800 text-sm">
                <strong>Next steps:</strong><br/>
                1. Check your email inbox (and spam folder)<br/>
                2. Click the verification link<br/>
                3. You'll be redirected to login and start finding experts!
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        {step !== 'verification' && (
          <div className="flex justify-between mt-8">
            <button
              onClick={handleBack}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                step === 'basic' 
                  ? 'invisible' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              disabled={step === 'basic'}
            >
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={isLoading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Processing...' : step === 'preferences' ? 'Complete Registration' : 'Next'}
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Already have an account?{' '}
            <button
              onClick={() => window.location.href = '/login'}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CustomerRegistrationForm;