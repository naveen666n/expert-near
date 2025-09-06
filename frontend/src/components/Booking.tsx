import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { servicesAPI } from '../services/servicesApi';

interface BookingForm {
  serviceDate: string;
  serviceTime: string;
  address: string;
  city: string;
  zipCode: string;
  additionalNotes: string;
  urgency: 'standard' | 'priority' | 'emergency';
}

const Booking: React.FC = () => {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [service, setService] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [bookingForm, setBookingForm] = useState<BookingForm>({
    serviceDate: '',
    serviceTime: '',
    address: '',
    city: '',
    zipCode: '',
    additionalNotes: '',
    urgency: 'standard'
  });

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login', {
        state: {
          returnUrl: location.pathname,
          message: 'Please login to book a service'
        }
      });
      return;
    }

    setIsLoggedIn(true);
    setUser(JSON.parse(userData));

    // Load service details
    const loadService = async () => {
      if (!serviceId) return;
      
      try {
        const serviceData = await servicesAPI.getServiceById(serviceId);
        setService(serviceData);
      } catch (error) {
        console.error('Failed to load service:', error);
        navigate('/services');
      }
    };

    loadService();
  }, [serviceId, navigate, location.pathname]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setBookingForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In real implementation, this would call the booking API
      console.log('Booking submitted:', {
        serviceId,
        userId: user.id,
        ...bookingForm
      });

      // Show success message and navigate
      alert('Booking request submitted successfully! We will contact you shortly to confirm the appointment.');
      navigate('/dashboard'); // Navigate to user dashboard

    } catch (error) {
      console.error('Booking error:', error);
      alert('Failed to submit booking. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getUrgencyMultiplier = () => {
    switch (bookingForm.urgency) {
      case 'priority': return 1.5;
      case 'emergency': return 2.0;
      default: return 1.0;
    }
  };

  const calculateEstimatedCost = () => {
    if (!service) return '$0';
    
    // Extract base price from service price string (e.g., "$75 - $150/hour")
    const priceMatch = service.price.match(/\$(\d+)/);
    const basePrice = priceMatch ? parseInt(priceMatch[1]) : 100;
    
    const multiplier = getUrgencyMultiplier();
    const estimatedCost = Math.round(basePrice * multiplier);
    
    return `$${estimatedCost}`;
  };

  if (!service || !isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="bg-white/70 backdrop-blur-sm border border-white/20 rounded-2xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 bg-gradient-to-r ${service.categoryColor} rounded-xl flex items-center justify-center text-2xl`}>
              {service.categoryIcon}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Book {service.name}</h1>
              <p className="text-gray-600 mb-2">{service.description}</p>
              <div className="flex items-center gap-4">
                <span className="text-green-600 font-semibold">{service.price}</span>
                <div className="flex items-center gap-1">
                  <span className="text-yellow-400">★</span>
                  <span className="text-gray-600">{service.rating}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white/70 backdrop-blur-sm border border-white/20 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Booking Details</h2>

              {/* Customer Info */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-3">Customer Information</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-700">
                    <strong>{user.firstName} {user.lastName}</strong>
                  </p>
                  <p className="text-gray-600">{user.email}</p>
                </div>
              </div>

              {/* Service Date & Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Preferred Date</label>
                  <input
                    type="date"
                    name="serviceDate"
                    value={bookingForm.serviceDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">Preferred Time</label>
                  <select
                    name="serviceTime"
                    value={bookingForm.serviceTime}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select Time</option>
                    <option value="08:00">8:00 AM</option>
                    <option value="09:00">9:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="16:00">4:00 PM</option>
                    <option value="17:00">5:00 PM</option>
                  </select>
                </div>
              </div>

              {/* Service Address */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-3">Service Address</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    name="address"
                    placeholder="Street Address"
                    value={bookingForm.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="city"
                      placeholder="City"
                      value={bookingForm.city}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <input
                      type="text"
                      name="zipCode"
                      placeholder="ZIP Code"
                      value={bookingForm.zipCode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Urgency Level */}
              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">Service Urgency</label>
                <select
                  name="urgency"
                  value={bookingForm.urgency}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="standard">Standard (3-5 days)</option>
                  <option value="priority">Priority (1-2 days) - +50%</option>
                  <option value="emergency">Emergency (Same day) - +100%</option>
                </select>
              </div>

              {/* Additional Notes */}
              <div className="mb-6">
                <label className="block text-gray-700 font-semibold mb-2">Additional Notes</label>
                <textarea
                  name="additionalNotes"
                  placeholder="Please describe any specific requirements or details about the service needed..."
                  value={bookingForm.additionalNotes}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-4 rounded-lg font-semibold transition-all duration-300 ${
                  isLoading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transform hover:scale-105'
                } text-white shadow-lg`}
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Submitting Booking...
                  </span>
                ) : (
                  'Submit Booking Request'
                )}
              </button>
            </form>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white/70 backdrop-blur-sm border border-white/20 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Booking Summary</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Service</span>
                  <span className="font-semibold">{service.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Base Rate</span>
                  <span className="font-semibold">{service.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Urgency</span>
                  <span className="font-semibold capitalize">{bookingForm.urgency}</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between text-lg font-bold">
                  <span>Estimated Starting From</span>
                  <span className="text-green-600">{calculateEstimatedCost()}/hour</span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">What's Next?</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• We'll review your request within 1 hour</li>
                  <li>• An expert will contact you to confirm details</li>
                  <li>• Service will be scheduled at your convenience</li>
                  <li>• Payment is due after service completion</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;