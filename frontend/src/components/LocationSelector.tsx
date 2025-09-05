import React, { useState, useEffect } from 'react';
import { simpleApiService } from '../services/simple-api.service';
import type { State, District } from '../types/location';

interface LocationSelectorProps {
  onLocationChange: (location: {
    stateId?: string;
    stateName?: string;
    districtId?: string;
    districtName?: string;
  }) => void;
  initialStateId?: string;
  initialDistrictId?: string;
  className?: string;
  required?: boolean;
}

const LocationSelector: React.FC<LocationSelectorProps> = ({
  onLocationChange,
  initialStateId,
  initialDistrictId,
  className = '',
  required = false,
}) => {
  const [states, setStates] = useState<State[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [selectedStateId, setSelectedStateId] = useState<string>(initialStateId || '');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(initialDistrictId || '');
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [error, setError] = useState<string>('');

  // Load states on component mount
  useEffect(() => {
    loadStates();
  }, []);

  // Load districts when state changes
  useEffect(() => {
    if (selectedStateId) {
      loadDistricts(selectedStateId);
    } else {
      setDistricts([]);
      setSelectedDistrictId('');
    }
  }, [selectedStateId]);

  const loadStates = async () => {
    try {
      setLoadingStates(true);
      setError('');
      const statesData = await simpleApiService.getStates();
      setStates(statesData);
    } catch (err) {
      setError('Failed to load states. Please try again.');
      console.error('Error loading states:', err);
    } finally {
      setLoadingStates(false);
    }
  };

  const loadDistricts = async (stateId: string) => {
    try {
      setLoadingDistricts(true);
      setError('');
      const districtsData = await simpleApiService.getDistrictsByState(stateId);
      setDistricts(districtsData);
    } catch (err) {
      setError('Failed to load districts. Please try again.');
      console.error('Error loading districts:', err);
    } finally {
      setLoadingDistricts(false);
    }
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const stateId = e.target.value;
    setSelectedStateId(stateId);
    setSelectedDistrictId('');
    
    const selectedState = states.find(s => s.id === stateId);
    
    onLocationChange({
      stateId: stateId || undefined,
      stateName: selectedState?.name,
      districtId: undefined,
      districtName: undefined,
    });
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const districtId = e.target.value;
    setSelectedDistrictId(districtId);
    
    const selectedState = states.find(s => s.id === selectedStateId);
    const selectedDistrict = districts.find(d => d.id === districtId);
    
    onLocationChange({
      stateId: selectedStateId,
      stateName: selectedState?.name,
      districtId: districtId || undefined,
      districtName: selectedDistrict?.name,
    });
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {error && (
        <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md p-2">
          {error}
        </div>
      )}

      {/* State Selector */}
      <div>
        <label htmlFor="state-select" className="block text-sm font-medium text-gray-700 mb-1">
          State {required && <span className="text-red-500">*</span>}
        </label>
        <select
          id="state-select"
          value={selectedStateId}
          onChange={handleStateChange}
          disabled={loadingStates}
          required={required}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
        >
          <option value="">
            {loadingStates ? 'Loading states...' : 'Select a state'}
          </option>
          {states.map((state) => (
            <option key={state.id} value={state.id}>
              {state.name} ({state.code})
            </option>
          ))}
        </select>
      </div>

      {/* District Selector */}
      <div>
        <label htmlFor="district-select" className="block text-sm font-medium text-gray-700 mb-1">
          District {required && <span className="text-red-500">*</span>}
        </label>
        <select
          id="district-select"
          value={selectedDistrictId}
          onChange={handleDistrictChange}
          disabled={!selectedStateId || loadingDistricts}
          required={required}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
        >
          <option value="">
            {!selectedStateId
              ? 'Select a state first'
              : loadingDistricts
              ? 'Loading districts...'
              : 'Select a district'}
          </option>
          {districts.map((district) => (
            <option key={district.id} value={district.id}>
              {district.name} ({district.code})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default LocationSelector;