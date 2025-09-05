import React, { useState } from 'react';
import newAuthService, { ExpertRegistrationData } from '../../services/authService.new';

interface ExpertRegistrationFormProps {
  onSuccess: (message: string) => void;
  onError: (error: string) => void;
}

interface Skill {
  name: string;
  price_per_hour: number;
}

const ExpertRegistrationForm: React.FC<ExpertRegistrationFormProps> = ({
  onSuccess,
  onError
}) => {
  const [step, setStep] = useState<'basic' | 'location' | 'expertise' | 'verification'>('basic');
  const [isLoading, setIsLoading] = useState(false);
  
  // Form data state
  const [formData, setFormData] = useState<ExpertRegistrationData>({
    // Basic Information
    first_name: '',
    last_name: '',
    email: '',
    mobile: '',
    password: '',
    role: 'expert',
    
    // Location Information
    country: 'India',
    state: '',
    mandal: '',
    village: '',
    pincode: '',
    
    // Expert Specific Information
    specializations: [],
    skills: [],
    experience_years: 0,
    bio: ''
  });

  const [confirmPassword, setConfirmPassword] = useState('');
  const [newSkill, setNewSkill] = useState<Skill>({ name: '', price_per_hour: 0 });
  const [newSpecialization, setNewSpecialization] = useState('');

  // Common specializations for experts
  const commonSpecializations = [
    'Web Development',
    'Mobile App Development',
    'Digital Marketing',
    'Content Writing',
    'Graphic Design',
    'Data Science',
    'Business Consulting',
    'Financial Planning',
    'Legal Services',
    'Healthcare Consulting',
    'Education & Training',
    'Photography',
    'Video Production',
    'Music & Audio',
    'Interior Design',
    'Agriculture Consulting',
    'Cooking & Nutrition',
    'Fitness & Wellness',
    'Language Translation',
    'Technical Support'
  ];

  // Indian states
  const indianStates = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
    'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
    'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
  ];

  const updateFormData = (field: keyof ExpertRegistrationData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addSpecialization = (spec: string) => {
    if (spec && !formData.specializations.includes(spec)) {
      updateFormData('specializations', [...formData.specializations, spec]);
      setNewSpecialization('');
    }
  };

  const removeSpecialization = (index: number) => {
    const updated = formData.specializations.filter((_, i) => i !== index);
    updateFormData('specializations', updated);
  };

  const addSkill = () => {
    if (newSkill.name && newSkill.price_per_hour > 0) {
      const skillExists = formData.skills.some(skill => skill.name === newSkill.name);
      if (!skillExists) {
        updateFormData('skills', [...formData.skills, { ...newSkill }]);
        setNewSkill({ name: '', price_per_hour: 0 });
      }
    }
  };

  const removeSkill = (index: number) => {
    const updated = formData.skills.filter((_, i) => i !== index);
    updateFormData('skills', updated);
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

  const validateExpertiseInfo = (): boolean => {
    if (formData.specializations.length === 0) {
      onError('Please select at least one specialization');
      return false;
    }
    
    if (formData.skills.length === 0) {
      onError('Please add at least one skill with pricing');
      return false;
    }
    
    if (formData.experience_years < 0) {
      onError('Please enter valid years of experience');
      return false;
    }
    
    if (!formData.bio.trim() || formData.bio.trim().length < 50) {
      onError('Please provide a bio with at least 50 characters');
      return false;
    }
    
    return true;
  };

  const handleNext = () => {
    if (step === 'basic' && validateBasicInfo()) {
      setStep('location');
    } else if (step === 'location' && validateLocationInfo()) {
      setStep('expertise');
    } else if (step === 'expertise' && validateExpertiseInfo()) {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step === 'location') setStep('basic');
    else if (step === 'expertise') setStep('location');
    else if (step === 'verification') setStep('expertise');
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center px-4 py-8">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">🎯</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Join as Expert</h1>
          <p className="text-gray-600">
            {step === 'basic' ? 'Enter your basic information' :
             step === 'location' ? 'Tell us your location details' :
             step === 'expertise' ? 'Share your expertise and skills' :
             'Verify your email address'}
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              ['basic', 'location', 'expertise', 'verification'].includes(step) 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>1</div>
            <div className={`w-16 h-1 ${step === 'basic' ? 'bg-gray-200' : 'bg-green-600'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              ['location', 'expertise', 'verification'].includes(step) 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>2</div>
            <div className={`w-16 h-1 ${['basic', 'location'].includes(step) ? 'bg-gray-200' : 'bg-green-600'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              ['expertise', 'verification'].includes(step) 
                ? 'bg-green-600 text-white' 
                : 'bg-gray-200 text-gray-600'
            }`}>3</div>
            <div className={`w-16 h-1 ${step === 'verification' ? 'bg-green-600' : 'bg-gray-200'}`}></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === 'verification' 
                ? 'bg-green-600 text-white' 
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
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
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                required
              />
            </div>
          </div>
        )}

        {/* Expertise Information Step */}
        {step === 'expertise' && (
          <div className="space-y-6">
            {/* Specializations */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specializations * (Select from common ones or add custom)
              </label>
              <div className="mb-3">
                <div className="flex flex-wrap gap-2">
                  {commonSpecializations.map(spec => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => addSpecialization(spec)}
                      className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                        formData.specializations.includes(spec)
                          ? 'bg-green-600 text-white border-green-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-green-500'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSpecialization}
                  onChange={(e) => setNewSpecialization(e.target.value)}
                  placeholder="Add custom specialization"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => addSpecialization(newSpecialization)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Add
                </button>
              </div>
              {formData.specializations.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {formData.specializations.map((spec, index) => (
                    <span key={index} className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                      {spec}
                      <button
                        type="button"
                        onClick={() => removeSpecialization(index)}
                        className="ml-2 text-green-600 hover:text-green-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Skills with Pricing */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Skills with Pricing * (₹/hour)
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newSkill.name}
                  onChange={(e) => setNewSkill(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Skill name"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <input
                  type="number"
                  value={newSkill.price_per_hour || ''}
                  onChange={(e) => setNewSkill(prev => ({ ...prev, price_per_hour: Number(e.target.value) }))}
                  placeholder="Price/hour"
                  min="0"
                  className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Add
                </button>
              </div>
              {formData.skills.length > 0 && (
                <div className="space-y-2">
                  {formData.skills.map((skill, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                      <span className="font-medium">{skill.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-green-600 font-bold">₹{skill.price_per_hour}/hour</span>
                        <button
                          type="button"
                          onClick={() => removeSkill(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Experience Years */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Years of Experience *
              </label>
              <input
                type="number"
                value={formData.experience_years || ''}
                onChange={(e) => updateFormData('experience_years', Number(e.target.value))}
                min="0"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                required
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Professional Bio * (Minimum 50 characters)
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => updateFormData('bio', e.target.value)}
                placeholder="Tell potential clients about your experience, expertise, and what makes you unique..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                required
              />
              <div className="text-sm text-gray-500 mt-1">
                {formData.bio.length} characters (minimum 50 required)
              </div>
            </div>
          </div>
        )}

        {/* Verification Step */}
        {step === 'verification' && (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <span className="text-green-600 text-2xl">📧</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Check Your Email</h3>
              <p className="text-gray-600">
                We've sent a verification code to {formData.email}. 
                Please check your email and click the verification link to complete your registration.
              </p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 text-sm">
                <strong>Next steps:</strong><br/>
                1. Check your email inbox (and spam folder)<br/>
                2. Click the verification link<br/>
                3. You'll be redirected to login and start getting clients!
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
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Processing...' : step === 'expertise' ? 'Complete Registration' : 'Next'}
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Already have an account?{' '}
            <button
              onClick={() => window.location.href = '/login'}
              className="text-green-600 hover:text-green-700 font-medium"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ExpertRegistrationForm;