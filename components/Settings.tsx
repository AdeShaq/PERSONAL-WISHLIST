import React, { useState } from 'react';

interface SettingsProps {
  enableTransitionAlarm: boolean;
  enableBlockStartAlarm: boolean;
  alarmVolume: number;
  transitionAlarmMinutes: number;
  selectedScheduleType: string;
  customScheduleTypes: any;
  availableCurrencies: any;
  selectedCurrency: string;
  alarmType?: string;
  customAlarmFile?: string;
  onToggleTransitionAlarm: () => void;
  onToggleBlockStartAlarm: () => void;
  onVolumeChange: (volume: number) => void;
  onTransitionAlarmMinutesChange: (minutes: number) => void;
  onScheduleTypeChange: (type: string) => void;
  onCreateCustomSchedule: (schedule: any) => void;
  onDeleteCustomSchedule: (id: string) => void;
  onAddCurrency: (currency: any) => void;
  onDeleteCurrency: (code: string) => void;
  onUpdateCurrencyRate: (code: string, rate: number) => void;
  onCurrencyChange: (currency: string) => void;
  onDataClear: (type: string) => void;
  onExportData: () => void;
  onImportData: (data: any) => void;
  onTestAlarm: () => void;
  onTestMobileNotification: () => void;
  onAlarmTypeChange?: (type: string) => void;
  onCustomAlarmFileChange?: (file: string) => void;
}

interface DropdownSectionProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const DropdownSection: React.FC<DropdownSectionProps> = ({ title, icon, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-700 transition-colors duration-200"
      >
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{icon}</span>
          <h3 className="text-xl font-bold text-white">{title}</h3>
        </div>
        <div className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </button>
      
      {isOpen && (
        <div className="px-6 pb-6 border-t border-gray-700">
          <div className="pt-4">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

const Settings: React.FC<SettingsProps> = ({
  enableTransitionAlarm,
  enableBlockStartAlarm,
  alarmVolume,
  transitionAlarmMinutes,
  selectedScheduleType,
  customScheduleTypes,
  availableCurrencies,
  selectedCurrency,
  alarmType,
  customAlarmFile,
  onToggleTransitionAlarm,
  onToggleBlockStartAlarm,
  onVolumeChange,
  onTransitionAlarmMinutesChange,
  onScheduleTypeChange,
  onCreateCustomSchedule,
  onDeleteCustomSchedule,
  onAddCurrency,
  onDeleteCurrency,
  onUpdateCurrencyRate,
  onCurrencyChange,
  onDataClear,
  onExportData,
  onImportData,
  onTestAlarm,
  onTestMobileNotification,
  onAlarmTypeChange,
  onCustomAlarmFileChange
}) => {
  const [theme, setTheme] = useState('dark');
  const [showCustomScheduleModal, setShowCustomScheduleModal] = useState(false);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [showDataClearModal, setShowDataClearModal] = useState(false);
  const [selectedDataType, setSelectedDataType] = useState('all');
  
  // Custom Schedule Modal States
  const [customScheduleName, setCustomScheduleName] = useState('');
  const [customScheduleDescription, setCustomScheduleDescription] = useState('');
  const [customScheduleDays, setCustomScheduleDays] = useState<string[]>([]);
  
  // Currency Modal States
  const [newCurrencyCode, setNewCurrencyCode] = useState('');
  const [newCurrencyName, setNewCurrencyName] = useState('');
  const [newCurrencySymbol, setNewCurrencySymbol] = useState('');
  const [newCurrencyRate, setNewCurrencyRate] = useState(1);

  const handleCreateCustomSchedule = () => {
    if (customScheduleName && customScheduleDays.length > 0) {
      const newSchedule = {
        name: customScheduleName,
        description: customScheduleDescription,
        days: customScheduleDays,
        timeBlocks: [] // Will be populated by user later
      };
      onCreateCustomSchedule(newSchedule);
      setShowCustomScheduleModal(false);
      setCustomScheduleName('');
      setCustomScheduleDescription('');
      setCustomScheduleDays([]);
    }
  };

  const handleAddCurrency = () => {
    if (newCurrencyCode && newCurrencyName && newCurrencySymbol && newCurrencyRate > 0) {
      const newCurrency = {
        code: newCurrencyCode.toUpperCase(),
        name: newCurrencyName,
        symbol: newCurrencySymbol,
        rate: newCurrencyRate
      };
      onAddCurrency(newCurrency);
      setShowCurrencyModal(false);
      setNewCurrencyCode('');
      setNewCurrencyName('');
      setNewCurrencySymbol('');
      setNewCurrencyRate(1);
    }
  };

  const handleDataClear = () => {
    onDataClear(selectedDataType);
    setShowDataClearModal(false);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
        ⚙️ Settings
      </h2>
      
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Alarm & Notification Settings */}
        <DropdownSection title="Alarm & Notification Settings" icon="🔔" defaultOpen={true}>
          <div className="space-y-6">
            {/* Transition Alarm */}
            <div className="bg-gray-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-lg font-semibold text-white">Transition Alarm</h4>
                  <p className="text-sm text-gray-400">Alert before time blocks end</p>
                </div>
                <button
                  onClick={onToggleTransitionAlarm}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    enableTransitionAlarm ? 'bg-blue-600' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      enableTransitionAlarm ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              {enableTransitionAlarm && (
                <div>
                  <label className="block text-white font-medium mb-2">Minutes before block ends</label>
                  <input
                    type="number"
                    value={transitionAlarmMinutes}
                    onChange={(e) => onTransitionAlarmMinutesChange(Number(e.target.value))}
                    className="w-full p-3 rounded-lg bg-gray-600 border border-gray-500 text-white focus:border-blue-400 focus:outline-none"
                    min="1"
                    max="30"
                  />
                </div>
              )}
            </div>

            {/* Block Start Alarm */}
            <div className="bg-gray-700 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-lg font-semibold text-white">Block Start Alarm</h4>
                  <p className="text-sm text-gray-400">Alert when new time blocks begin</p>
                </div>
                <button
                  onClick={onToggleBlockStartAlarm}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    enableBlockStartAlarm ? 'bg-blue-600' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      enableBlockStartAlarm ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Volume Control */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-4">Alarm Volume</h4>
              <div className="flex items-center space-x-4">
                <span className="text-gray-400">🔈</span>
                <input
                  type="range"
                  min="-60"
                  max="0"
                  value={alarmVolume}
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  className="flex-1 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-gray-400">🔊</span>
                <span className="text-white font-medium w-12">{Math.round(((alarmVolume + 60) / 60) * 100)}%</span>
              </div>
            </div>

            {/* Alarm Type Selection */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-4">Alarm Sound Type</h4>
              <div className="space-y-4">
                <select
                  value={alarmType || 'beep'}
                  onChange={(e) => onAlarmTypeChange?.(e.target.value)}
                  className="w-full p-3 rounded-lg bg-gray-600 border border-gray-500 text-white focus:border-blue-400 focus:outline-none"
                >
                  <option value="beep">🔊 Classic Beep (Loud & Sharp)</option>
                  <option value="chime">🎵 Gentle Chime</option>
                  <option value="bell">🔔 Metal Bell</option>
                  <option value="digital">⚡ Digital Alarm</option>
                  <option value="custom">📁 Custom Sound File</option>
                </select>
                
                {alarmType === 'custom' && (
                  <div className="mt-4">
                    <label className="block text-white font-medium mb-2">Upload Custom Alarm Sound</label>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const url = URL.createObjectURL(file);
                          onCustomAlarmFileChange?.(url);
                        }
                      }}
                      className="w-full p-3 rounded-lg bg-gray-600 border border-gray-500 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                    />
                    <p className="text-xs text-gray-400 mt-2">
                      Supported formats: MP3, WAV, OGG. For best results, use short, loud audio files.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Test Buttons */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-4">Test Alarms & Notifications</h4>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={onTestAlarm}
                  className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors duration-300 flex items-center space-x-2"
                >
                  <span>🔊</span>
                  <span>Test Alarm</span>
                </button>
                <button
                  onClick={onTestMobileNotification}
                  className="px-4 py-2 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition-colors duration-300 flex items-center space-x-2"
                >
                  <span>📱</span>
                  <span>Test Mobile Notification</span>
                </button>
              </div>
            </div>
          </div>
        </DropdownSection>

        {/* Schedule Management */}
        <DropdownSection title="Schedule Management" icon="📅">
          <div className="space-y-6">
            {/* Schedule Type Selection */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-4">Active Schedule Type</h4>
              <select
                value={selectedScheduleType}
                onChange={(e) => onScheduleTypeChange(e.target.value)}
                className="w-full p-3 rounded-lg bg-gray-600 border border-gray-500 text-white focus:border-blue-400 focus:outline-none"
              >
                <option value="bootcamp">Bootcamp Schedule</option>
                <option value="growth">Growth Schedule</option>
                <option value="rest">Rest Schedule</option>
                {Object.keys(customScheduleTypes).map(scheduleId => (
                  <option key={scheduleId} value={scheduleId}>
                    {customScheduleTypes[scheduleId].name}
                  </option>
                ))}
              </select>
            </div>

            {/* Custom Schedule Management */}
            <div className="bg-gray-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-lg font-semibold text-white">Create Your Own Schedules</h4>
                  <p className="text-sm text-gray-400">Design custom schedules beyond the default bootcamp/growth/rest pattern</p>
                </div>
                <button
                  onClick={() => setShowCustomScheduleModal(true)}
                  className="px-4 py-2 bg-cyan-600 text-white font-bold rounded-lg hover:bg-cyan-700 transition-colors duration-300 flex items-center space-x-2"
                >
                  <span>➕</span>
                  <span>New Schedule</span>
                </button>
              </div>
              
              {/* Display existing custom schedules */}
              <div className="space-y-3">
                {Object.entries(customScheduleTypes).map(([scheduleId, schedule]: [string, any]) => (
                  <div key={scheduleId} className="bg-gray-600 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex-1">
                      <h5 className="font-medium text-white">{schedule.name}</h5>
                      <p className="text-sm text-gray-300">{schedule.description}</p>
                      <p className="text-xs text-cyan-400">
                        Days: {schedule.days.join(', ')} • {schedule.timeBlocks?.length || 0} blocks
                      </p>
                    </div>
                    <button
                      onClick={() => onDeleteCustomSchedule(scheduleId)}
                      className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                ))}
                
                {Object.keys(customScheduleTypes).length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <p>No custom schedules created yet.</p>
                    <p className="text-sm">Click "New Schedule" to create your first custom schedule!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </DropdownSection>

        {/* Currency Management */}
        <DropdownSection title="Currency Management" icon="💰">
          <div className="space-y-6">
            <div className="bg-gray-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-lg font-semibold text-white">Manage Currencies</h4>
                  <p className="text-sm text-gray-400">Add and manage different currencies for your wishlist</p>
                </div>
                <button
                  onClick={() => setShowCurrencyModal(true)}
                  className="px-4 py-2 bg-yellow-600 text-white font-bold rounded-lg hover:bg-yellow-700 transition-colors duration-300 flex items-center space-x-2"
                >
                  <span>➕</span>
                  <span>Add Currency</span>
                </button>
              </div>
              
              {/* Current selected currency */}
              <div className="mb-4 p-3 bg-yellow-900/30 rounded-lg border border-yellow-700/50">
                <p className="text-sm text-yellow-300 mb-2">
                  <span className="font-semibold">Current Currency:</span> {availableCurrencies[selectedCurrency]?.name} ({availableCurrencies[selectedCurrency]?.symbol})
                </p>
                <select
                  value={selectedCurrency}
                  onChange={(e) => onCurrencyChange(e.target.value)}
                  className="w-full p-2 rounded bg-gray-600 border border-gray-500 text-white focus:border-yellow-400 focus:outline-none"
                >
                  {Object.entries(availableCurrencies).map(([code, currency]: [string, any]) => (
                    <option key={code} value={code}>
                      {currency.name} ({currency.symbol}) - Rate: {currency.rate}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Display available currencies */}
              <div className="space-y-2">
                <h5 className="font-medium text-white mb-2">Available Currencies:</h5>
                {Object.entries(availableCurrencies).map(([code, currency]: [string, any]) => (
                  <div key={code} className="bg-gray-600 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex-1">
                      <span className="font-medium text-white">{currency.name}</span>
                      <span className="text-gray-300 ml-2">({currency.symbol})</span>
                      <span className="text-sm text-gray-400 ml-2">Rate: {currency.rate}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        value={currency.rate}
                        onChange={(e) => onUpdateCurrencyRate(code, Number(e.target.value))}
                        className="w-20 p-1 text-sm rounded bg-gray-700 border border-gray-500 text-white"
                        step="0.01"
                        min="0"
                      />
                      {code !== 'NGN' && (
                        <button
                          onClick={() => onDeleteCurrency(code)}
                          className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </DropdownSection>

        {/* Data Backup & Sync */}
        <DropdownSection title="Data Backup & Sync" icon="💾">
          <div className="space-y-6">
            {/* Export Data */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-2 flex items-center">
                <span className="text-xl mr-2">📤</span>
                Export Data
              </h4>
              <p className="text-gray-300 mb-4">Download all your data as a backup file</p>
              <button
                onClick={onExportData}
                className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors duration-300 flex items-center space-x-2"
              >
                <span>📁</span>
                <span>Download Backup</span>
              </button>
            </div>
            
            {/* Import Data */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-2 flex items-center">
                <span className="text-xl mr-2">📥</span>
                Import Data
              </h4>
              <p className="text-gray-300 mb-4">Restore data from a backup file</p>
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      try {
                        const data = JSON.parse(event.target?.result as string);
                        onImportData(data);
                      } catch (error) {
                        alert('Invalid backup file format');
                      }
                    };
                    reader.readAsText(file);
                  }
                }}
                className="w-full p-3 rounded-lg bg-gray-600 border border-gray-500 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
              />
            </div>

            {/* Clear Data */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-2 flex items-center">
                <span className="text-xl mr-2">🗑️</span>
                Clear App Data
              </h4>
              <p className="text-gray-300 mb-4">Remove specific data or reset the entire app</p>
              <button
                onClick={() => setShowDataClearModal(true)}
                className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors duration-300 flex items-center space-x-2"
              >
                <span>🧹</span>
                <span>Clear Data</span>
              </button>
            </div>

            {/* Offline Status */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-2 flex items-center">
                <span className="text-xl mr-2">🌐</span>
                Offline Mode
              </h4>
              <p className="text-gray-300 mb-4">App works fully offline with service worker caching</p>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 bg-green-400 rounded-full"></span>
                <span className="text-green-400 text-sm">Offline functionality enabled</span>
              </div>
            </div>
          </div>
        </DropdownSection>

        {/* About */}
        <DropdownSection title="About" icon="ℹ️">
          <div className="space-y-4">
            <div className="text-center">
              <h4 className="text-lg font-semibold text-white mb-2">Personal Wishlist & Savings Tracker</h4>
              <p className="text-gray-400 mb-4">Version 1.0.0</p>
              <p className="text-gray-300 text-sm">
                A comprehensive app to track your wishlist, savings, schedule, and personal growth.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="text-center p-4 bg-gray-700 rounded-lg">
                <p className="text-2xl mb-2">🎯</p>
                <p className="text-sm text-gray-300">Goal Tracking</p>
              </div>
              <div className="text-center p-4 bg-gray-700 rounded-lg">
                <p className="text-2xl mb-2">💰</p>
                <p className="text-sm text-gray-300">Savings Management</p>
              </div>
              <div className="text-center p-4 bg-gray-700 rounded-lg">
                <p className="text-2xl mb-2">📅</p>
                <p className="text-sm text-gray-300">Schedule Planning</p>
              </div>
              <div className="text-center p-4 bg-gray-700 rounded-lg">
                <p className="text-2xl mb-2">📊</p>
                <p className="text-sm text-gray-300">Progress Tracking</p>
              </div>
            </div>
          </div>
        </DropdownSection>

      </div>

      {/* Custom Schedule Modal */}
      {showCustomScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70" onClick={() => setShowCustomScheduleModal(false)}>
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="text-2xl mr-3">🗓️</span>
              Create Custom Schedule
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-white font-medium mb-2">Schedule Name *</label>
                <input
                  type="text"
                  value={customScheduleName}
                  onChange={(e) => setCustomScheduleName(e.target.value)}
                  placeholder="e.g., Intensive Study Week"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Description</label>
                <textarea
                  value={customScheduleDescription}
                  onChange={(e) => setCustomScheduleDescription(e.target.value)}
                  placeholder="Optional description for your custom schedule"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:border-cyan-400 focus:outline-none"
                  rows={3}
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Active Days *</label>
                <div className="grid grid-cols-7 gap-2">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                    <button
                      key={day}
                      onClick={() => {
                        const newDays = customScheduleDays.includes(day)
                          ? customScheduleDays.filter(d => d !== day)
                          : [...customScheduleDays, day];
                        setCustomScheduleDays(newDays);
                      }}
                      className={`p-2 rounded-lg text-sm font-medium transition-colors ${
                        customScheduleDays.includes(day)
                          ? 'bg-cyan-600 text-white'
                          : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-6 border-t border-gray-700 mt-6">
              <button 
                onClick={() => setShowCustomScheduleModal(false)} 
                className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateCustomSchedule}
                disabled={!customScheduleName || customScheduleDays.length === 0}
                className="px-6 py-3 bg-cyan-600 text-white font-bold rounded-lg hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <span>🗓️</span>
                <span>Create Schedule</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Currency Modal */}
      {showCurrencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70" onClick={() => setShowCurrencyModal(false)}>
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="text-2xl mr-3">💰</span>
              Add New Currency
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-white font-medium mb-2">Currency Code *</label>
                <input
                  type="text"
                  value={newCurrencyCode}
                  onChange={(e) => setNewCurrencyCode(e.target.value.toUpperCase())}
                  placeholder="e.g., USD, EUR, GBP"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:border-yellow-400 focus:outline-none"
                  maxLength={3}
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Currency Name *</label>
                <input
                  type="text"
                  value={newCurrencyName}
                  onChange={(e) => setNewCurrencyName(e.target.value)}
                  placeholder="e.g., US Dollar"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:border-yellow-400 focus:outline-none"
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Currency Symbol *</label>
                <input
                  type="text"
                  value={newCurrencySymbol}
                  onChange={(e) => setNewCurrencySymbol(e.target.value)}
                  placeholder="e.g., $, €, £"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:border-yellow-400 focus:outline-none"
                  maxLength={3}
                />
              </div>
              
              <div>
                <label className="block text-white font-medium mb-2">Exchange Rate (to NGN) *</label>
                <input
                  type="number"
                  value={newCurrencyRate}
                  onChange={(e) => setNewCurrencyRate(Number(e.target.value))}
                  placeholder="e.g., 1650.50"
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:border-yellow-400 focus:outline-none"
                  step="0.01"
                  min="0"
                />
                <p className="text-xs text-gray-400 mt-1">How many NGN equals 1 unit of this currency</p>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-6 border-t border-gray-700 mt-6">
              <button 
                onClick={() => setShowCurrencyModal(false)} 
                className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddCurrency}
                className="px-6 py-3 bg-yellow-600 text-white font-bold rounded-lg hover:bg-yellow-700 flex items-center space-x-2"
              >
                <span>💰</span>
                <span>Add Currency</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Data Clear Modal */}
      {showDataClearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70" onClick={() => setShowDataClearModal(false)}>
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-red-300 mb-4 flex items-center">
              <span className="text-2xl mr-3">🗑️</span>
              Clear App Data
            </h2>
            
            <div className="space-y-4">
              <p className="text-gray-300">Select what data you want to clear:</p>
              
              <div className="space-y-2">
                {[
                  { value: 'all', label: 'All Data', description: 'Clear everything and reset the app' },
                  { value: 'wishlist', label: 'Wishlist Items', description: 'Remove all wishlist items' },
                  { value: 'savings', label: 'Savings History', description: 'Clear savings records' },
                  { value: 'schedules', label: 'Time Blocks', description: 'Remove all scheduled blocks' },
                  { value: 'tracking', label: 'Progress Tracking', description: 'Clear books, projects, habits, GOMYCODE' },
                  { value: 'reminders', label: 'Reminders', description: 'Remove all reminders' }
                ].map(option => (
                  <label key={option.value} className="flex items-start space-x-3 p-3 rounded-lg border border-gray-600 hover:bg-gray-700 cursor-pointer">
                    <input
                      type="radio"
                      name="dataType"
                      value={option.value}
                      checked={selectedDataType === option.value}
                      onChange={(e) => setSelectedDataType(e.target.value)}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-medium text-white">{option.label}</p>
                      <p className="text-sm text-gray-400">{option.description}</p>
                    </div>
                  </label>
                ))}
              </div>
              
              <div className="bg-red-900/30 rounded-lg p-3 border border-red-700/50">
                <p className="text-sm text-red-300">
                  <span className="font-semibold">⚠️ Warning:</span> This action cannot be undone. Consider exporting your data first.
                </p>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 pt-6 border-t border-gray-700 mt-6">
              <button 
                onClick={() => setShowDataClearModal(false)} 
                className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700"
              >
                Cancel
              </button>
              <button 
                onClick={handleDataClear}
                className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 flex items-center space-x-2"
              >
                <span>🗑️</span>
                <span>Clear {selectedDataType === 'all' ? 'All Data' : selectedDataType}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;