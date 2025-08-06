import React from 'react';
import * as Tone from 'tone'; // Import Tone.js

interface SettingsProps {
  enableAlarms: boolean;
  setEnableAlarms: (enabled: boolean) => void;
  transitionAlarmMinutes: number;
  setTransitionAlarmMinutes: (minutes: number) => void;
  hardStopAlarmSound: string;
  setHardStopAlarmSound: (sound: string) => void;
  transitionAlarmSound: string;
  setTransitionAlarmSound: (sound: string) => void;
  playSound: (soundType: 'hardStop' | 'transition') => void; // New prop for testing alarms
  notificationPermission: NotificationPermission; // New prop for permission status
  requestNotificationPermission: () => void; // New prop to request permission
}

const Settings: React.FC<SettingsProps> = ({
  enableAlarms,
  setEnableAlarms,
  transitionAlarmMinutes,
  setTransitionAlarmMinutes,
  hardStopAlarmSound,
  setHardStopAlarmSound,
  transitionAlarmSound,
  setTransitionAlarmSound,
  playSound, // Destructure new prop
  notificationPermission, // Destructure new prop
  requestNotificationPermission, // Destructure new prop
}) => {

  const handleTestAlarm = (type: 'hardStop' | 'transition') => {
    // Ensure Tone.js context is running before playing
    if (Tone.context.state !== 'running') {
      Tone.start();
    }
    playSound(type);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
        App Settings
      </h2>

      <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 mb-8">
        <h3 className="text-xl font-bold text-white mb-4">Alarm & Notification Preferences</h3>
        <div className="flex flex-col space-y-4">
          <label className="flex items-center space-x-3 text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={enableAlarms}
              onChange={(e) => setEnableAlarms(e.target.checked)}
              className="form-checkbox h-6 w-6 text-teal-500 bg-gray-600 border-gray-500 rounded focus:ring-teal-400"
            />
            <span className="text-lg">Enable All Alarms</span>
          </label>

          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <label htmlFor="transitionMinutes" className="text-gray-300 w-full sm:w-auto">Transition Alarm (minutes before end):</label>
            <input
              type="number"
              id="transitionMinutes"
              value={transitionAlarmMinutes}
              onChange={(e) => setTransitionAlarmMinutes(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full sm:w-24 p-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-teal-400 outline-none"
              min="1"
              disabled={!enableAlarms} // Disable if alarms are off
            />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <label htmlFor="hardStopSound" className="text-gray-300 w-full sm:w-auto">Hard Stop Sound:</label>
            <select
              id="hardStopSound"
              value={hardStopAlarmSound}
              onChange={(e) => setHardStopAlarmSound(e.target.value)}
              className="w-full sm:w-48 p-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-teal-400 outline-none"
              disabled={!enableAlarms} // Disable if alarms are off
            >
              <option value="default">Default Beep</option>
              {/* Add more sound options here */}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <label htmlFor="transitionSound" className="text-gray-300 w-full sm:w-auto">Transition Sound:</label>
            <select
              id="transitionSound"
              value={transitionAlarmSound}
              onChange={(e) => setTransitionAlarmSound(e.target.value)}
              className="w-full sm:w-48 p-2 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-teal-400 outline-none"
              disabled={!enableAlarms} // Disable if alarms are off
            >
              <option value="default">Default Chime</option>
              {/* Add more sound options here */}
            </select>
          </div>

          {/* Notification Permission Button */}
          <div className="mt-4">
            {notificationPermission === 'default' && (
              <button
                onClick={requestNotificationPermission}
                className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors duration-300 w-full"
              >
                Enable Desktop Notifications
              </button>
            )}
            {notificationPermission === 'granted' && (
              <p className="text-green-400 text-center">Desktop Notifications Enabled!</p>
            )}
            {notificationPermission === 'denied' && (
              <p className="text-red-400 text-center">Desktop Notifications Blocked. Please enable in browser settings.</p>
            )}
          </div>

          {/* Test Alarm Buttons */}
          <div className="flex flex-wrap gap-4 mt-4 justify-center">
            <button
              onClick={() => handleTestAlarm('hardStop')}
              className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors duration-300"
              disabled={!enableAlarms}
            >
              Test Hard Stop Alarm
            </button>
            <button
              onClick={() => handleTestAlarm('transition')}
              className="px-6 py-3 bg-yellow-600 text-white font-bold rounded-lg hover:bg-yellow-700 transition-colors duration-300"
              disabled={!enableAlarms}
            >
              Test Transition Alarm
            </button>
          </div>
        </div>
      </div>

      {/* Add more settings sections here */}
      <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-white mb-4">Data Management</h3>
        <div className="flex flex-col space-y-4">
          <button
            onClick={() => alert('Export Data functionality coming soon!')} // Placeholder
            className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors duration-300 w-full sm:w-auto"
          >
            Export All Data
          </button>
          <button
            onClick={() => alert('Import Data functionality coming soon!')} // Placeholder
            className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-colors duration-300 w-full sm:w-auto"
          >
            Import Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
