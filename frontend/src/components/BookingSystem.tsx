import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface Service {
  id: string;
  title: string;
  category: string;
  price: number;
  duration: string;
  description: string;
  expertId: string;
  expertName: string;
  expertRating: number;
  expertImage?: string;
  location: string;
  availableSlots: string[];
}

interface BookingData {
  serviceId: string;
  expertId: string;
  date: string;
  time: string;
  notes?: string;
  customerInfo: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
}

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
}

interface BookingSystemProps {
  selectedService?: Service;
  onClose?: () => void;
}

const BookingSystem: React.FC<BookingSystemProps> = ({ selectedService, onClose }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [currentStep, setCurrentStep] = useState<'service' | 'datetime' | 'details' | 'confirmation'>('service');
  const [selectedServiceData, setSelectedServiceData] = useState<Service | null>(selectedService || null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [bookingNotes, setBookingNotes] = useState<string>('');
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookingId, setBookingId] = useState<string>('');

  // Mock services data
  const mockServices: Service[] = [
    {
      id: '1',
      title: 'Home Cleaning Service',
      category: 'Home Services',
      price: 75,
      duration: '2-3 hours',
      description: 'Professional home cleaning including all rooms, bathrooms, and kitchen',
      expertId: 'expert_1',
      expertName: 'Sarah Johnson',
      expertRating: 4.8,
      location: 'Downtown Area',
      availableSlots: ['09:00', '10:00', '14:00', '15:00', '16:00']
    },
    {
      id: '2',
      title: 'Plumbing Repair',
      category: 'Home Services',
      price: 120,
      duration: '1-2 hours',
      description: 'Expert plumbing services for leaks, installations, and repairs',
      expertId: 'expert_2',
      expertName: 'Mike Wilson',
      expertRating: 4.9,
      location: 'City Wide',
      availableSlots: ['08:00', '10:00', '13:00', '15:00', '17:00']
    },
    {
      id: '3',
      title: 'Electrical Installation',
      category: 'Home Services',
      price: 200,
      duration: '2-4 hours',
      description: 'Safe electrical installations and repairs by certified electricians',
      expertId: 'expert_3',
      expertName: 'Alex Thompson',
      expertRating: 4.7,
      location: 'Suburbs',
      availableSlots: ['09:00', '11:00', '14:00', '16:00']
    },
    {
      id: '4',
      title: 'Computer Repair',
      category: 'Technology',
      price: 80,
      duration: '1-3 hours',
      description: 'Hardware and software troubleshooting and repair services',
      expertId: 'expert_4',
      expertName: 'Jennifer Lee',
      expertRating: 4.6,
      location: 'Online/On-site',
      availableSlots: ['10:00', '12:00', '14:00', '16:00', '18:00']
    }
  ];

  useEffect(() => {
    // Load user data
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setCustomerInfo({
        name: `${parsedUser.firstName} ${parsedUser.lastName}`,
        email: parsedUser.email,
        phone: parsedUser.phone || '',
        address: ''
      });
    }
  }, []);

  const handleServiceSelect = (service: Service) => {
    setSelectedServiceData(service);
    setCurrentStep('datetime');
  };

  const handleDateTimeConfirm = () => {
    if (!selectedDate || !selectedTime) {
      setError('Please select both date and time');
      return;
    }
    setError('');
    setCurrentStep('details');
  };

  const handleBookingSubmit = async () => {
    if (!customerInfo.name || !customerInfo.email || !customerInfo.phone) {
      setError('Please fill in all required customer information');
      return;
    }

    if (!selectedServiceData) {
      setError('No service selected');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Simulate booking creation
      const mockBookingId = `booking_${Date.now()}`;
      
      const bookingData: BookingData = {
        serviceId: selectedServiceData.id,
        expertId: selectedServiceData.expertId,
        date: selectedDate,
        time: selectedTime,
        notes: bookingNotes,
        customerInfo
      };

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      setBookingId(mockBookingId);
      setCurrentStep('confirmation');
    } catch (error) {
      setError('Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    
    return dates;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const resetBooking = () => {
    setCurrentStep('service');
    setSelectedServiceData(null);
    setSelectedDate('');
    setSelectedTime('');
    setBookingNotes('');
    setError('');
    setBookingId('');
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Book a Service</h1>
          <p className="text-gray-600 mt-2">Connect with verified experts in your area</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        )}
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {[
            { key: 'service', label: 'Choose Service', icon: '🔧' },
            { key: 'datetime', label: 'Select Date & Time', icon: '📅' },
            { key: 'details', label: 'Booking Details', icon: '📝' },
            { key: 'confirmation', label: 'Confirmation', icon: '✅' }
          ].map((step, index) => (
            <div key={step.key} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                currentStep === step.key 
                  ? 'bg-blue-600 border-blue-600 text-white' 
                  : index < ['service', 'datetime', 'details', 'confirmation'].indexOf(currentStep)
                    ? 'bg-green-600 border-green-600 text-white'
                    : 'border-gray-300 text-gray-500'
              }`}>
                <span className="text-sm">{step.icon}</span>
              </div>
              <div className="ml-3">
                <p className={`text-sm font-medium ${
                  currentStep === step.key ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {step.label}
                </p>
              </div>
              {index < 3 && (
                <div className={`flex-1 h-1 mx-4 rounded ${
                  index < ['service', 'datetime', 'details', 'confirmation'].indexOf(currentStep)
                    ? 'bg-green-600'
                    : 'bg-gray-300'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Step 1: Service Selection */}
      {currentStep === 'service' && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Choose a Service</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {mockServices.map((service) => (
              <div
                key={service.id}
                className={`border rounded-lg p-6 cursor-pointer transition-all hover:shadow-md ${
                  selectedServiceData?.id === service.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                }`}
                onClick={() => handleServiceSelect(service)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{service.title}</h3>
                    <p className="text-sm text-gray-600 mb-3">{service.description}</p>
                  </div>
                  <span className="text-lg font-bold text-blue-600">${service.price}</span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Expert:</span>
                    <span className="font-medium">{service.expertName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Rating:</span>
                    <span className="font-medium">⭐ {service.expertRating}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Duration:</span>
                    <span className="font-medium">{service.duration}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-medium">{service.location}</span>
                  </div>
                </div>
                
                <button className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Select This Service
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Date & Time Selection */}
      {currentStep === 'datetime' && selectedServiceData && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Select Date & Time</h2>
            <button
              onClick={() => setCurrentStep('service')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              ← Change Service
            </button>
          </div>

          {/* Selected Service Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-medium text-gray-900">{selectedServiceData.title}</h3>
                <p className="text-sm text-gray-600">with {selectedServiceData.expertName}</p>
              </div>
              <span className="text-lg font-bold text-blue-600">${selectedServiceData.price}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Date Selection */}
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Choose Date</h3>
              <div className="grid grid-cols-2 gap-3">
                {generateAvailableDates().slice(0, 8).map((date) => (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    className={`p-3 text-left border rounded-lg hover:border-blue-500 transition-colors ${
                      selectedDate === date ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="font-medium text-gray-900">
                      {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="text-xs text-gray-600">
                      {new Date(date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Time Selection */}
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Choose Time</h3>
              <div className="grid grid-cols-2 gap-3">
                {selectedServiceData.availableSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`p-3 text-center border rounded-lg hover:border-blue-500 transition-colors ${
                      selectedTime === time ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="font-medium text-gray-900">
                      {formatTime(time)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {selectedDate && selectedTime && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800 font-medium">
                📅 Selected: {formatDate(selectedDate)} at {formatTime(selectedTime)}
              </p>
            </div>
          )}

          <div className="mt-8 flex justify-end">
            <button
              onClick={handleDateTimeConfirm}
              disabled={!selectedDate || !selectedTime}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Continue to Details
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Booking Details */}
      {currentStep === 'details' && selectedServiceData && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Booking Details</h2>
            <button
              onClick={() => setCurrentStep('datetime')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              ← Change Date/Time
            </button>
          </div>

          {/* Booking Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-gray-900 mb-2">Booking Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Service:</span>
                <span className="font-medium">{selectedServiceData.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Expert:</span>
                <span className="font-medium">{selectedServiceData.expertName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span className="font-medium">{formatDate(selectedDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Time:</span>
                <span className="font-medium">{formatTime(selectedTime)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{selectedServiceData.duration}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="text-gray-900">Total:</span>
                <span className="text-blue-600">${selectedServiceData.price}</span>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="space-y-6">
            <h3 className="font-medium text-gray-900">Customer Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                <input
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone *</label>
                <input
                  type="tel"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <input
                  type="text"
                  value={customerInfo.address}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes (Optional)</label>
              <textarea
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Any specific requirements or additional information..."
              />
            </div>
          </div>

          <div className="mt-8 flex justify-end space-x-4">
            <button
              onClick={() => setCurrentStep('datetime')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleBookingSubmit}
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Creating Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Confirmation */}
      {currentStep === 'confirmation' && selectedServiceData && (
        <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-green-600 text-2xl">✅</span>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Confirmed!</h2>
          <p className="text-gray-600 mb-6">
            Your booking has been successfully created. You will receive a confirmation email shortly.
          </p>

          <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
            <h3 className="font-medium text-gray-900 mb-4">Booking Details</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Booking ID:</span>
                <span className="font-medium">{bookingId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Service:</span>
                <span className="font-medium">{selectedServiceData.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Expert:</span>
                <span className="font-medium">{selectedServiceData.expertName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date & Time:</span>
                <span className="font-medium">{formatDate(selectedDate)} at {formatTime(selectedTime)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total:</span>
                <span className="font-bold text-blue-600">${selectedServiceData.price}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              The expert will contact you soon to confirm the booking details.
            </p>
            
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => navigate('/customer-dashboard')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                View Dashboard
              </button>
              <button
                onClick={resetBooking}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Book Another Service
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingSystem;