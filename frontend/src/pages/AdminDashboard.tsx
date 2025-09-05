import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import StatCard from '../components/admin/StatCard';
import CommissionManager from '../components/admin/CommissionManager';
import ActivityFeed from '../components/admin/ActivityFeed';
import RealTimeMetrics from '../components/admin/RealTimeMetrics';

interface AdminStats {
  totalStates: number;
  totalDistricts: number;
  totalMandals: number;
  totalVillages: number;
  totalCommissions: number;
  defaultCommissionRate: number;
}

interface State {
  id: string;
  name: string;
  code: string;
  displayName?: string;
  isActive: boolean;
  districtCount?: number;
  createdAt: string;
  updatedAt: string;
}

interface District {
  id: string;
  name: string;
  code: string;
  displayName?: string;
  stateId: string;
  mandalCount?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [states, setStates] = useState<State[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [mandals, setMandals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Location management state
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load admin stats
      const adminStatsResponse = await fetch('http://localhost:3000/admin/stats');
      const adminStats = await adminStatsResponse.json();

      // Load states
      const statesResponse = await fetch('http://localhost:3000/locations/states');
      const statesData = await statesResponse.json();

      setStats(adminStats);
      setStates(statesData);

      // Load districts for the first state if available
      if (statesData.length > 0) {
        try {
          const districtsResponse = await fetch(`http://localhost:3000/locations/states/${statesData[0].id}/districts`);
          if (districtsResponse.ok) {
            const districtsData = await districtsResponse.json();
            setDistricts(districtsData);
          }
          setSelectedState(statesData[0].id);
        } catch (districtErr) {
          // Ignore district loading errors, continue with states data
          console.log('Districts not available for state:', statesData[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setError('Failed to load admin data. Using fallback data for demo.');
      
      // Fallback data for demo purposes
      setStats({
        totalStates: 2,
        totalDistricts: 5,
        totalMandals: 6,
        totalVillages: 18,
        totalCommissions: 3,
        defaultCommissionRate: 10
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStateChange = async (stateId: string) => {
    if (stateId === selectedState) return;
    
    try {
      setSelectedState(stateId);
      setSelectedDistrict('');
      setMandals([]);
      
      const districtsResponse = await fetch(`http://localhost:3000/locations/states/${stateId}/districts`);
      if (districtsResponse.ok) {
        const districtsData = await districtsResponse.json();
        setDistricts(districtsData);
      }
    } catch (err) {
      console.error('Failed to load districts:', err);
      setError('Failed to load districts');
    }
  };

  const handleDistrictChange = async (districtId: string) => {
    if (districtId === selectedDistrict) return;
    
    try {
      setSelectedDistrict(districtId);
      
      const mandalsResponse = await fetch(`http://localhost:3000/locations/districts/${districtId}/mandals`);
      if (mandalsResponse.ok) {
        const mandalsData = await mandalsResponse.json();
        setMandals(mandalsData);
      }
    } catch (err) {
      console.error('Failed to load mandals:', err);
      // Don't show error for mandals, just log it
      console.log('Mandals not available for district:', districtId);
      setMandals([]);
    }
  };

  const SettingsTab = () => {
    const [activeSettingsTab, setActiveSettingsTab] = useState('general');
    const [settings, setSettings] = useState({
      general: {
        platformName: 'Expert Near',
        platformDescription: 'Connecting experts with customers for local services',
        contactEmail: 'admin@expertNear.com',
        supportPhone: '+91-9876543210',
        timezone: 'Asia/Kolkata',
        language: 'en',
        maintenanceMode: false
      },
      commission: {
        defaultRate: 10,
        minimumBooking: 100,
        platformFee: 2.5,
        paymentProcessingFee: 2.9,
        expertPayoutCycle: 'weekly',
        autoPayoutEnabled: true
      },
      notifications: {
        emailEnabled: true,
        smsEnabled: true,
        pushEnabled: true,
        bookingConfirmation: true,
        paymentReminders: true,
        expertNotifications: true,
        marketingEmails: false
      },
      security: {
        twoFactorEnabled: true,
        sessionTimeout: 30,
        passwordPolicy: 'strong',
        apiRateLimit: 1000,
        allowedIpAddresses: [],
        encryptionLevel: 'AES-256'
      },
      integrations: {
        paymentGateway: 'razorpay',
        smsProvider: 'twilio',
        emailProvider: 'sendgrid',
        mapProvider: 'google',
        analyticsEnabled: true,
        backupEnabled: true
      }
    });

    const handleSettingChange = (category: string, key: string, value: any) => {
      setSettings(prev => ({
        ...prev,
        [category]: {
          ...prev[category as keyof typeof prev],
          [key]: value
        }
      }));
    };

    const SettingsSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        {children}
      </div>
    );

    const ToggleSwitch = ({ 
      enabled, 
      onChange, 
      label, 
      description 
    }: { 
      enabled: boolean, 
      onChange: (value: boolean) => void, 
      label: string, 
      description?: string 
    }) => (
      <div className="flex items-center justify-between py-3">
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-900">{label}</h4>
          {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
        </div>
        <button
          onClick={() => onChange(!enabled)}
          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
            enabled ? 'bg-blue-600' : 'bg-gray-200'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
              enabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    );

    const renderGeneralSettings = () => (
      <div className="space-y-6">
        <SettingsSection title="Platform Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Platform Name</label>
              <input
                type="text"
                value={settings.general.platformName}
                onChange={(e) => handleSettingChange('general', 'platformName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
              <input
                type="email"
                value={settings.general.contactEmail}
                onChange={(e) => handleSettingChange('general', 'contactEmail', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Support Phone</label>
              <input
                type="tel"
                value={settings.general.supportPhone}
                onChange={(e) => handleSettingChange('general', 'supportPhone', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
              <select
                value={settings.general.timezone}
                onChange={(e) => handleSettingChange('general', 'timezone', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York (EST)</option>
                <option value="Europe/London">Europe/London (GMT)</option>
              </select>
            </div>
          </div>
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Platform Description</label>
            <textarea
              value={settings.general.platformDescription}
              onChange={(e) => handleSettingChange('general', 'platformDescription', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </SettingsSection>

        <SettingsSection title="System Status">
          <ToggleSwitch
            enabled={settings.general.maintenanceMode}
            onChange={(value) => handleSettingChange('general', 'maintenanceMode', value)}
            label="Maintenance Mode"
            description="Enable to temporarily disable the platform for maintenance"
          />
        </SettingsSection>
      </div>
    );

    const renderCommissionSettings = () => (
      <div className="space-y-6">
        <SettingsSection title="Commission & Fees">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Default Commission Rate (%)</label>
              <input
                type="number"
                value={settings.commission.defaultRate}
                onChange={(e) => handleSettingChange('commission', 'defaultRate', Number(e.target.value))}
                min="0"
                max="50"
                step="0.1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Booking Amount (₹)</label>
              <input
                type="number"
                value={settings.commission.minimumBooking}
                onChange={(e) => handleSettingChange('commission', 'minimumBooking', Number(e.target.value))}
                min="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Platform Fee (%)</label>
              <input
                type="number"
                value={settings.commission.platformFee}
                onChange={(e) => handleSettingChange('commission', 'platformFee', Number(e.target.value))}
                min="0"
                max="10"
                step="0.1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Processing Fee (%)</label>
              <input
                type="number"
                value={settings.commission.paymentProcessingFee}
                onChange={(e) => handleSettingChange('commission', 'paymentProcessingFee', Number(e.target.value))}
                min="0"
                max="5"
                step="0.1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </SettingsSection>

        <SettingsSection title="Expert Payouts">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payout Cycle</label>
              <select
                value={settings.commission.expertPayoutCycle}
                onChange={(e) => handleSettingChange('commission', 'expertPayoutCycle', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <ToggleSwitch
              enabled={settings.commission.autoPayoutEnabled}
              onChange={(value) => handleSettingChange('commission', 'autoPayoutEnabled', value)}
              label="Auto Payout"
              description="Automatically process payouts according to the schedule"
            />
          </div>
        </SettingsSection>
      </div>
    );

    const renderNotificationSettings = () => (
      <div className="space-y-6">
        <SettingsSection title="Notification Channels">
          <div className="space-y-4">
            <ToggleSwitch
              enabled={settings.notifications.emailEnabled}
              onChange={(value) => handleSettingChange('notifications', 'emailEnabled', value)}
              label="Email Notifications"
              description="Send notifications via email"
            />
            <ToggleSwitch
              enabled={settings.notifications.smsEnabled}
              onChange={(value) => handleSettingChange('notifications', 'smsEnabled', value)}
              label="SMS Notifications"
              description="Send notifications via SMS"
            />
            <ToggleSwitch
              enabled={settings.notifications.pushEnabled}
              onChange={(value) => handleSettingChange('notifications', 'pushEnabled', value)}
              label="Push Notifications"
              description="Send push notifications to mobile apps"
            />
          </div>
        </SettingsSection>

        <SettingsSection title="Notification Types">
          <div className="space-y-4">
            <ToggleSwitch
              enabled={settings.notifications.bookingConfirmation}
              onChange={(value) => handleSettingChange('notifications', 'bookingConfirmation', value)}
              label="Booking Confirmations"
              description="Send confirmation when bookings are made"
            />
            <ToggleSwitch
              enabled={settings.notifications.paymentReminders}
              onChange={(value) => handleSettingChange('notifications', 'paymentReminders', value)}
              label="Payment Reminders"
              description="Send reminders for pending payments"
            />
            <ToggleSwitch
              enabled={settings.notifications.expertNotifications}
              onChange={(value) => handleSettingChange('notifications', 'expertNotifications', value)}
              label="Expert Notifications"
              description="Send notifications to experts about new bookings"
            />
            <ToggleSwitch
              enabled={settings.notifications.marketingEmails}
              onChange={(value) => handleSettingChange('notifications', 'marketingEmails', value)}
              label="Marketing Emails"
              description="Send promotional and marketing emails"
            />
          </div>
        </SettingsSection>
      </div>
    );

    const renderSecuritySettings = () => (
      <div className="space-y-6">
        <SettingsSection title="Authentication & Security">
          <div className="space-y-4">
            <ToggleSwitch
              enabled={settings.security.twoFactorEnabled}
              onChange={(value) => handleSettingChange('security', 'twoFactorEnabled', value)}
              label="Two-Factor Authentication"
              description="Require 2FA for admin accounts"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout (minutes)</label>
              <input
                type="number"
                value={settings.security.sessionTimeout}
                onChange={(e) => handleSettingChange('security', 'sessionTimeout', Number(e.target.value))}
                min="5"
                max="480"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password Policy</label>
              <select
                value={settings.security.passwordPolicy}
                onChange={(e) => handleSettingChange('security', 'passwordPolicy', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="basic">Basic (8+ characters)</option>
                <option value="medium">Medium (8+ chars, numbers)</option>
                <option value="strong">Strong (8+ chars, numbers, symbols)</option>
              </select>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection title="API & Rate Limiting">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">API Rate Limit (requests/hour)</label>
              <input
                type="number"
                value={settings.security.apiRateLimit}
                onChange={(e) => handleSettingChange('security', 'apiRateLimit', Number(e.target.value))}
                min="100"
                max="10000"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Encryption Level</label>
              <select
                value={settings.security.encryptionLevel}
                onChange={(e) => handleSettingChange('security', 'encryptionLevel', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="AES-128">AES-128</option>
                <option value="AES-256">AES-256</option>
              </select>
            </div>
          </div>
        </SettingsSection>
      </div>
    );

    const renderIntegrationSettings = () => (
      <div className="space-y-6">
        <SettingsSection title="Payment Gateway">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Provider</label>
              <select
                value={settings.integrations.paymentGateway}
                onChange={(e) => handleSettingChange('integrations', 'paymentGateway', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="razorpay">Razorpay</option>
                <option value="stripe">Stripe</option>
                <option value="payu">PayU</option>
              </select>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection title="Communication Services">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">SMS Provider</label>
              <select
                value={settings.integrations.smsProvider}
                onChange={(e) => handleSettingChange('integrations', 'smsProvider', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="twilio">Twilio</option>
                <option value="msg91">MSG91</option>
                <option value="textlocal">TextLocal</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Provider</label>
              <select
                value={settings.integrations.emailProvider}
                onChange={(e) => handleSettingChange('integrations', 'emailProvider', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="sendgrid">SendGrid</option>
                <option value="mailgun">Mailgun</option>
                <option value="ses">Amazon SES</option>
              </select>
            </div>
          </div>
        </SettingsSection>

        <SettingsSection title="Additional Services">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Map Provider</label>
              <select
                value={settings.integrations.mapProvider}
                onChange={(e) => handleSettingChange('integrations', 'mapProvider', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="google">Google Maps</option>
                <option value="mapbox">Mapbox</option>
                <option value="openstreet">OpenStreetMap</option>
              </select>
            </div>
            <ToggleSwitch
              enabled={settings.integrations.analyticsEnabled}
              onChange={(value) => handleSettingChange('integrations', 'analyticsEnabled', value)}
              label="Analytics Tracking"
              description="Enable analytics and tracking services"
            />
            <ToggleSwitch
              enabled={settings.integrations.backupEnabled}
              onChange={(value) => handleSettingChange('integrations', 'backupEnabled', value)}
              label="Automatic Backups"
              description="Enable automatic daily backups"
            />
          </div>
        </SettingsSection>
      </div>
    );

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Settings & Configuration</h2>
            <p className="text-gray-600 mt-1">Manage platform settings and system configuration</p>
          </div>
          <div className="flex space-x-3">
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Reset to Defaults
            </button>
            <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Save Changes
            </button>
          </div>
        </div>

        {/* Settings Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Settings">
              {[
                { key: 'general', label: 'General', icon: '⚙️' },
                { key: 'commission', label: 'Commission', icon: '💰' },
                { key: 'notifications', label: 'Notifications', icon: '🔔' },
                { key: 'security', label: 'Security', icon: '🔐' },
                { key: 'integrations', label: 'Integrations', icon: '🔌' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveSettingsTab(tab.key)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                    activeSettingsTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Settings Content */}
        <div>
          {activeSettingsTab === 'general' && renderGeneralSettings()}
          {activeSettingsTab === 'commission' && renderCommissionSettings()}
          {activeSettingsTab === 'notifications' && renderNotificationSettings()}
          {activeSettingsTab === 'security' && renderSecuritySettings()}
          {activeSettingsTab === 'integrations' && renderIntegrationSettings()}
        </div>
      </div>
    );
  };

  const AnalyticsTab = () => {
    const [timeRange, setTimeRange] = useState('7d');
    const [selectedMetric, setSelectedMetric] = useState('bookings');

    // Mock analytics data
    const analyticsData = {
      bookings: {
        current: 1247,
        previous: 1089,
        change: 14.5,
        data: [
          { period: 'Mon', value: 165 },
          { period: 'Tue', value: 142 },
          { period: 'Wed', value: 198 },
          { period: 'Thu', value: 187 },
          { period: 'Fri', value: 221 },
          { period: 'Sat', value: 176 },
          { period: 'Sun', value: 158 }
        ]
      },
      revenue: {
        current: 89542,
        previous: 76234,
        change: 17.5,
        data: [
          { period: 'Mon', value: 12450 },
          { period: 'Tue', value: 10890 },
          { period: 'Wed', value: 15230 },
          { period: 'Thu', value: 14120 },
          { period: 'Fri', value: 16780 },
          { period: 'Sat', value: 13450 },
          { period: 'Sun', value: 6622 }
        ]
      },
      users: {
        current: 3456,
        previous: 2987,
        change: 15.7,
        data: [
          { period: 'Mon', value: 34 },
          { period: 'Tue', value: 28 },
          { period: 'Wed', value: 45 },
          { period: 'Thu', value: 38 },
          { period: 'Fri', value: 52 },
          { period: 'Sat', value: 41 },
          { period: 'Sun', value: 29 }
        ]
      },
      experts: {
        current: 234,
        previous: 198,
        change: 18.2,
        data: [
          { period: 'Mon', value: 5 },
          { period: 'Tue', value: 3 },
          { period: 'Wed', value: 8 },
          { period: 'Thu', value: 6 },
          { period: 'Fri', value: 9 },
          { period: 'Sat', value: 4 },
          { period: 'Sun', value: 1 }
        ]
      }
    };

    const categoryBreakdown = [
      { name: 'Home Cleaning', bookings: 342, revenue: 25650, percentage: 27.4 },
      { name: 'AC Repair', bookings: 289, revenue: 23120, percentage: 23.2 },
      { name: 'Plumbing', bookings: 234, revenue: 14040, percentage: 20.8 },
      { name: 'Electrical', bookings: 198, revenue: 13860, percentage: 15.9 },
      { name: 'Pest Control', bookings: 184, revenue: 22080, percentage: 14.7 }
    ];

    const locationStats = [
      { location: 'Hyderabad', bookings: 456, revenue: 34200, growth: 23.5 },
      { location: 'Visakhapatnam', bookings: 298, revenue: 22350, growth: 18.2 },
      { location: 'Vijayawada', bookings: 234, revenue: 17550, growth: 15.6 },
      { location: 'Warangal', bookings: 189, revenue: 14175, growth: 12.8 },
      { location: 'Guntur', bookings: 167, revenue: 12525, growth: 9.4 }
    ];

    const getMaxValue = (data: any[]) => {
      return Math.max(...data.map(d => d.value));
    };

    const formatValue = (value: number, type: string) => {
      if (type === 'revenue') {
        return `₹${value.toLocaleString()}`;
      }
      return value.toLocaleString();
    };

    const currentData = analyticsData[selectedMetric as keyof typeof analyticsData];
    const maxValue = getMaxValue(currentData.data);

    const SimpleChart = ({ data, color = 'blue' }: { data: any[], color?: string }) => {
      const colorClasses = {
        blue: 'bg-blue-500',
        green: 'bg-green-500',
        purple: 'bg-purple-500',
        yellow: 'bg-yellow-500'
      };
      
      const selectedColor = colorClasses[color as keyof typeof colorClasses] || colorClasses.blue;

      return (
        <div className="flex items-end space-x-2 h-32">
          {data.map((item, index) => (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div className="w-full flex items-end justify-center mb-2">
                <div
                  className={`w-full ${selectedColor} rounded-t opacity-80 transition-all duration-300 hover:opacity-100`}
                  style={{
                    height: `${(item.value / maxValue) * 100}%`,
                    minHeight: '4px'
                  }}
                ></div>
              </div>
              <span className="text-xs text-gray-500 font-medium">{item.period}</span>
            </div>
          ))}
        </div>
      );
    };

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
            <p className="text-gray-600 mt-1">Track performance metrics and business insights</p>
          </div>
          <div className="flex items-center space-x-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="3m">Last 3 months</option>
              <option value="12m">Last 12 months</option>
            </select>
            <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              </svg>
              Export Report
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                +{analyticsData.bookings.change}%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{analyticsData.bookings.current.toLocaleString()}</h3>
            <p className="text-sm text-gray-500 mt-1">Total Bookings</p>
            <p className="text-xs text-gray-400 mt-2">vs {analyticsData.bookings.previous.toLocaleString()} last period</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                +{analyticsData.revenue.change}%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">₹{analyticsData.revenue.current.toLocaleString()}</h3>
            <p className="text-sm text-gray-500 mt-1">Total Revenue</p>
            <p className="text-xs text-gray-400 mt-2">vs ₹{analyticsData.revenue.previous.toLocaleString()} last period</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                +{analyticsData.users.change}%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{analyticsData.users.current.toLocaleString()}</h3>
            <p className="text-sm text-gray-500 mt-1">Total Users</p>
            <p className="text-xs text-gray-400 mt-2">vs {analyticsData.users.previous.toLocaleString()} last period</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                </svg>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                +{analyticsData.experts.change}%
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{analyticsData.experts.current.toLocaleString()}</h3>
            <p className="text-sm text-gray-500 mt-1">Active Experts</p>
            <p className="text-xs text-gray-400 mt-2">vs {analyticsData.experts.previous.toLocaleString()} last period</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interactive Chart */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Performance Trends</h3>
              <div className="flex space-x-2">
                {Object.keys(analyticsData).map((metric) => (
                  <button
                    key={metric}
                    onClick={() => setSelectedMetric(metric)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      selectedMetric === metric
                        ? 'bg-blue-100 text-blue-700 border border-blue-300'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {metric.charAt(0).toUpperCase() + metric.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <div className="flex items-center space-x-4 mb-2">
                <h4 className="text-2xl font-bold text-gray-900">
                  {formatValue(currentData.current, selectedMetric)}
                </h4>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  +{currentData.change}%
                </span>
              </div>
              <p className="text-sm text-gray-500">
                Total {selectedMetric} for the selected period
              </p>
            </div>
            <SimpleChart data={currentData.data} color={selectedMetric === 'bookings' ? 'blue' : selectedMetric === 'revenue' ? 'green' : selectedMetric === 'users' ? 'purple' : 'yellow'} />
          </div>

          {/* Top Locations */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Locations</h3>
            <div className="space-y-4">
              {locationStats.map((location, index) => (
                <div key={location.location} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-medium mr-3">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{location.location}</p>
                      <p className="text-xs text-gray-500">{location.bookings} bookings</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">₹{location.revenue.toLocaleString()}</p>
                    <p className="text-xs text-green-600">+{location.growth}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Category Performance */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Service Categories Performance</h3>
            <div className="text-sm text-gray-500">
              Showing top 5 categories by revenue
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-900">Category</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-900">Bookings</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-900">Revenue</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-900">Share</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-900">Performance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {categoryBreakdown.map((category) => (
                  <tr key={category.name} className="hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mr-3"></div>
                        <span className="font-medium text-gray-900">{category.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right text-gray-900">{category.bookings.toLocaleString()}</td>
                    <td className="py-4 px-4 text-right text-gray-900">₹{category.revenue.toLocaleString()}</td>
                    <td className="py-4 px-4 text-right text-gray-900">{category.percentage}%</td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end">
                        <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${category.percentage * 3.6}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600">{category.percentage}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const OverviewTab = () => (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <StatCard
          title="Total States"
          value={stats?.totalStates || 0}
          change={{ value: 5.2, type: 'increase' }}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          }
          color="blue"
          loading={loading}
        />
        <StatCard
          title="Total Districts"
          value={stats?.totalDistricts || 0}
          change={{ value: 2.1, type: 'increase' }}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          }
          color="green"
          loading={loading}
        />
        <StatCard
          title="Total Mandals"
          value={stats?.totalMandals || 0}
          change={{ value: 1.8, type: 'increase' }}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          }
          color="purple"
          loading={loading}
        />
        <StatCard
          title="Total Villages"
          value={stats?.totalVillages || 0}
          change={{ value: 3.5, type: 'increase' }}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          }
          color="yellow"
          loading={loading}
        />
        <StatCard
          title="Active Commissions"
          value={stats?.totalCommissions || 0}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          }
          color="red"
          loading={loading}
        />
        <StatCard
          title="Default Rate"
          value={`${stats?.defaultCommissionRate || 0}%`}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          color="indigo"
          loading={loading}
        />
      </div>

      {/* Real-time Metrics */}
      <RealTimeMetrics />

      {/* Activity Feed and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActivityFeed />
        
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={() => setActiveTab('commissions')}
                className="w-full flex items-center justify-between p-3 text-left bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors group"
              >
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  <span className="font-medium text-gray-900">Manage Commissions</span>
                </div>
                <svg className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              
              <button
                onClick={() => setActiveTab('locations')}
                className="w-full flex items-center justify-between p-3 text-left bg-green-50 hover:bg-green-100 rounded-lg transition-colors group"
              >
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="font-medium text-gray-900">Manage Locations</span>
                </div>
                <svg className="w-4 h-4 text-gray-400 group-hover:text-green-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">System Health</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Database</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1.5"></span>
                  Healthy
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">API Services</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1.5"></span>
                  Online
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Backend Server</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1.5"></span>
                  Running
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const ServicesTab = () => {
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Mock services data
    const mockServices = [
      {
        id: '1',
        name: 'Home Cleaning',
        category: 'Cleaning',
        description: 'Professional home cleaning service',
        basePrice: 500,
        duration: '2-3 hours',
        rating: 4.8,
        totalBookings: 234,
        activeExperts: 12,
        status: 'active',
        commission: 10,
        tags: ['cleaning', 'home', 'maintenance']
      },
      {
        id: '2',
        name: 'AC Repair',
        category: 'Appliance Repair',
        description: 'Air conditioner repair and maintenance',
        basePrice: 800,
        duration: '1-2 hours',
        rating: 4.6,
        totalBookings: 189,
        activeExperts: 8,
        status: 'active',
        commission: 12,
        tags: ['repair', 'ac', 'cooling']
      },
      {
        id: '3',
        name: 'Plumbing',
        category: 'Home Maintenance',
        description: 'Complete plumbing solutions',
        basePrice: 600,
        duration: '1-4 hours',
        rating: 4.7,
        totalBookings: 156,
        activeExperts: 15,
        status: 'active',
        commission: 10,
        tags: ['plumbing', 'repair', 'water']
      },
      {
        id: '4',
        name: 'Pest Control',
        category: 'Cleaning',
        description: 'Professional pest control service',
        basePrice: 1200,
        duration: '2-3 hours',
        rating: 4.5,
        totalBookings: 98,
        activeExperts: 6,
        status: 'active',
        commission: 15,
        tags: ['pest', 'control', 'cleaning']
      },
      {
        id: '5',
        name: 'Electrical Work',
        category: 'Home Maintenance',
        description: 'Electrical repairs and installations',
        basePrice: 700,
        duration: '1-3 hours',
        rating: 4.9,
        totalBookings: 145,
        activeExperts: 10,
        status: 'inactive',
        commission: 12,
        tags: ['electrical', 'repair', 'installation']
      }
    ];

    const mockCategories = [
      { id: '1', name: 'Cleaning', serviceCount: 12, color: 'blue' },
      { id: '2', name: 'Home Maintenance', serviceCount: 8, color: 'green' },
      { id: '3', name: 'Appliance Repair', serviceCount: 6, color: 'purple' },
      { id: '4', name: 'Beauty & Wellness', serviceCount: 4, color: 'pink' },
      { id: '5', name: 'Tutoring', serviceCount: 3, color: 'yellow' }
    ];

    const filteredServices = mockServices.filter(service => {
      const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
      const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           service.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    const getServiceStats = () => {
      const total = mockServices.length;
      const active = mockServices.filter(s => s.status === 'active').length;
      const totalBookings = mockServices.reduce((sum, s) => sum + s.totalBookings, 0);
      const avgRating = mockServices.reduce((sum, s) => sum + s.rating, 0) / mockServices.length;
      const totalExperts = mockServices.reduce((sum, s) => sum + s.activeExperts, 0);
      
      return { total, active, totalBookings, avgRating: avgRating.toFixed(1), totalExperts };
    };

    const stats = getServiceStats();

    const getStatusColor = (status: string) => {
      switch (status) {
        case 'active': return 'bg-green-100 text-green-800';
        case 'inactive': return 'bg-red-100 text-red-800';
        case 'pending': return 'bg-yellow-100 text-yellow-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    const getCategoryColor = (color: string) => {
      const colors = {
        blue: 'bg-blue-100 text-blue-800',
        green: 'bg-green-100 text-green-800',
        purple: 'bg-purple-100 text-purple-800',
        pink: 'bg-pink-100 text-pink-800',
        yellow: 'bg-yellow-100 text-yellow-800'
      };
      return colors[color as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Service Management</h2>
            <p className="text-gray-600 mt-1">Manage service categories, pricing, and configurations</p>
          </div>
          <div className="flex space-x-3">
            <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 text-white font-medium rounded-lg hover:from-green-600 hover:to-blue-600 transition-all duration-200 shadow-md hover:shadow-lg">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Category
            </button>
            <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Service
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m0 0l4-4m-4 4l4 4" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Services</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Services</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.active}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Bookings</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalBookings.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Avg Rating</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.avgRating}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Experts</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalExperts}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Section */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Service Categories</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {mockCategories.map((category) => (
              <div
                key={category.id}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedCategory === category.name
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => setSelectedCategory(category.name)}
              >
                <div className="text-center">
                  <div className={`inline-flex px-3 py-1 text-sm font-medium rounded-full mb-2 ${getCategoryColor(category.color)}`}>
                    {category.name}
                  </div>
                  <p className="text-lg font-semibold text-gray-900">{category.serviceCount}</p>
                  <p className="text-sm text-gray-500">services</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search services..."
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-blue-100 text-blue-700 border border-blue-300'
                    : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                }`}
              >
                All Categories
              </button>
            </div>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div key={service.id} className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor('blue')}`}>
                    {service.category}
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(service.status)}`}>
                    {service.status}
                  </span>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{service.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{service.description}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Base Price:</span>
                    <span className="font-medium text-gray-900">₹{service.basePrice}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Duration:</span>
                    <span className="font-medium text-gray-900">{service.duration}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Commission:</span>
                    <span className="font-medium text-gray-900">{service.commission}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    <span className="text-sm text-gray-600">{service.rating}</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {service.totalBookings} bookings
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    {service.activeExperts} active experts
                  </div>
                  <div className="flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                    <button className="text-gray-600 hover:text-gray-800 text-sm font-medium">View</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-16">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 48 48">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5a2 2 0 00-2 2v8a2 2 0 002 2h14m15-4a2 2 0 00-2-2v0a2 2 0 00-2 2v8a2 2 0 002 2v0a2 2 0 002-2v-8z" />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">No services found</h3>
            <p className="mt-1 text-gray-500">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    );
  };

  const UsersTab = () => {
    const [userFilter, setUserFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Mock users data
    const mockUsers = [
      {
        id: '1',
        name: 'John Smith',
        email: 'john.smith@example.com',
        phone: '+91-9876543210',
        role: 'expert',
        status: 'active',
        location: 'Hyderabad, TS',
        joinDate: '2024-01-15',
        lastActive: '2 hours ago',
        totalServices: 23,
        rating: 4.8
      },
      {
        id: '2',
        name: 'Priya Sharma',
        email: 'priya.sharma@example.com',
        phone: '+91-9876543211',
        role: 'customer',
        status: 'active',
        location: 'Visakhapatnam, AP',
        joinDate: '2024-02-20',
        lastActive: '1 day ago',
        totalBookings: 7,
        rating: 4.5
      },
      {
        id: '3',
        name: 'Admin User',
        email: 'admin@expertNear.com',
        phone: '+91-9876543212',
        role: 'admin',
        status: 'active',
        location: 'Hyderabad, TS',
        joinDate: '2023-12-01',
        lastActive: 'Online',
        permissions: ['all']
      },
      {
        id: '4',
        name: 'Rajesh Kumar',
        email: 'rajesh.kumar@example.com',
        phone: '+91-9876543213',
        role: 'expert',
        status: 'inactive',
        location: 'Vijayawada, AP',
        joinDate: '2024-03-10',
        lastActive: '2 weeks ago',
        totalServices: 5,
        rating: 4.2
      }
    ];

    const filteredUsers = mockUsers.filter(user => {
      const matchesFilter = userFilter === 'all' || user.role === userFilter;
      const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           user.email.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesFilter && matchesSearch;
    });

    const getUserStats = () => {
      const total = mockUsers.length;
      const active = mockUsers.filter(u => u.status === 'active').length;
      const experts = mockUsers.filter(u => u.role === 'expert').length;
      const customers = mockUsers.filter(u => u.role === 'customer').length;
      const admins = mockUsers.filter(u => u.role === 'admin').length;
      
      return { total, active, experts, customers, admins };
    };

    const stats = getUserStats();

    const getRoleColor = (role: string) => {
      switch (role) {
        case 'expert': return 'bg-blue-100 text-blue-800';
        case 'customer': return 'bg-green-100 text-green-800';
        case 'admin': return 'bg-purple-100 text-purple-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    const getStatusColor = (status: string) => {
      switch (status) {
        case 'active': return 'bg-green-100 text-green-800';
        case 'inactive': return 'bg-red-100 text-red-800';
        case 'pending': return 'bg-yellow-100 text-yellow-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    };

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
            <p className="text-gray-600 mt-1">Manage customers, experts, and administrators</p>
          </div>
          <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add User
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Users</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Users</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.active}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Experts</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.experts}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Customers</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.customers}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Admins</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.admins}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search users by name or email..."
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'expert', 'customer', 'admin'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setUserFilter(filter)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    userFilter === filter
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Users ({filteredUsers.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                            <span className="text-sm font-medium text-white">
                              {user.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                          <div className="text-xs text-gray-400">{user.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.status)}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {user.role === 'expert' && user.totalServices && (
                          <span>{user.totalServices} services • ⭐ {user.rating}</span>
                        )}
                        {user.role === 'customer' && user.totalBookings && (
                          <span>{user.totalBookings} bookings • ⭐ {user.rating}</span>
                        )}
                        {user.role === 'admin' && (
                          <span>Full access</span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">Last: {user.lastActive}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-900">Edit</button>
                        <button className="text-gray-600 hover:text-gray-900">View</button>
                        {user.role !== 'admin' && (
                          <button className="text-red-600 hover:text-red-900">Suspend</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const LocationsTab = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Location Management</h2>
          <p className="text-gray-600 mt-1">Manage states, districts, mandals, and villages</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => {
              alert('Add State functionality - Coming in next update!');
            }}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add State
          </button>
          <button
            onClick={() => {
              alert('Add District functionality - Coming in next update!');
            }}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 text-white font-medium rounded-lg hover:from-green-600 hover:to-blue-600 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add District
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* States */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">States ({states.length})</h3>
          </div>
          <div className="p-6">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {states.map((state) => (
                <div
                  key={state.id}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedState === state.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                  }`}
                  onClick={() => handleStateChange(state.id)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold">
                      {state.code}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{state.name}</h4>
                      <p className="text-sm text-gray-500">{state.districtCount || 0} districts</p>
                    </div>
                  </div>
                  {selectedState === state.id && (
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Districts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              Districts ({districts.length})
              {selectedState && (
                <span className="text-sm font-normal text-gray-500 ml-2">
                  in {states.find(s => s.id === selectedState)?.name}
                </span>
              )}
            </h3>
          </div>
          <div className="p-6">
            {districts.length === 0 ? (
              <div className="text-center py-8">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 48 48">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <p className="text-gray-500 mt-2">Select a state to view districts</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {districts.map((district) => (
                  <div
                    key={district.id}
                    className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedDistrict === district.id
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                    }`}
                    onClick={() => handleDistrictChange(district.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-lg flex items-center justify-center text-white font-semibold text-sm">
                        {district.code}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{district.name}</h4>
                        <p className="text-sm text-gray-500">{district.mandalCount || 0} mandals</p>
                      </div>
                    </div>
                    {selectedDistrict === district.id && (
                      <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mandals */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              Mandals ({mandals.length})
              {selectedDistrict && (
                <span className="text-sm font-normal text-gray-500 ml-2">
                  in {districts.find(d => d.id === selectedDistrict)?.name}
                </span>
              )}
            </h3>
          </div>
          <div className="p-6">
            {mandals.length === 0 ? (
              <div className="text-center py-8">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 48 48">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <p className="text-gray-500 mt-2">Select a district to view mandals</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {mandals.map((mandal) => (
                  <div
                    key={mandal.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-semibold text-sm">
                        {mandal.code}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{mandal.name}</h4>
                        <p className="text-sm text-gray-500">{mandal.villageCount || 0} villages</p>
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    if (error) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <svg className="mx-auto h-12 w-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 48 48">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading data</h3>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
            <button
              onClick={loadAdminData}
              className="mt-3 inline-flex items-center px-3 py-2 border border-transparent shadow-sm text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
        return <OverviewTab />;
      case 'commissions':
        return <CommissionManager />;
      case 'locations':
        return <LocationsTab />;
      case 'users':
        return <UsersTab />;
      case 'services':
        return <ServicesTab />;
      case 'analytics':
        return <AnalyticsTab />;
      case 'settings':
        return <SettingsTab />;
      default:
        return <OverviewTab />;
    }
  };

  return (
    <AdminLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </AdminLayout>
  );
};

export default AdminDashboard;