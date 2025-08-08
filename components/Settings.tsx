// src/components/Settings.tsx

import React, { useState, useRef } from 'react';
import * as Tone from 'tone';
import { exportDataAsFile, importDataFromFile, restoreFromAutoBackup } from '../utils/dataBackup';
import { TimeBlock, Category } from '../types';
import ScheduleEditor from './ScheduleEditor';

// A reusable toggle switch component for the UI
const ToggleSwitch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void }> = ({ checked, onChange }) => (
  <button
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 ${
      checked ? 'bg-blue-600' : 'bg-gray-600'
    }`}
  >
    <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ease-in-out ${
        checked ? 'translate-x-6' : 'translate-x-1'
    }`} />
  </button>
);

// A reusable accordion component for the schedule editors
const Accordion: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({ title, subtitle, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="bg-gray-900/50 rounded-lg">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-4 text-left">
        <div>
          <h4 className="font-semibold text-white">{title}</h4>
          <p className="text-sm text-gray-400">{subtitle}</p>
        </div>
        <svg className={`w-5 h-5 text-gray-400 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && <div className="p-4 border-t border-gray-700">{children}</div>}
    </div>
  );
};

interface SettingsProps {
  enableTransitionAlarm: boolean;
  setEnableTransitionAlarm: (enabled: boolean) => void;
  enableBlockStartAlarm: boolean;
  setEnableBlockStartAlarm: (enabled: boolean) => void;
  alarmVolume: number;
  setAlarmVolume: (volume: number) => void;
  transitionAlarmMinutes: number;
  setTransitionAlarmMinutes: (minutes: number) => void;
  ngnToUsdRate: number;
  setNgnToUsdRate: (rate: number) => void;
  playSound: (soundType: 'blockStart' | 'transition') => void;
  notificationPermission: NotificationPermission;
  requestNotificationPermission: () => void;
  bootcampTimeBlocks: TimeBlock[];
  growthTimeBlocks: TimeBlock[];
  restTimeBlocks: TimeBlock[];
  onAddTimeBlock: (block: Omit<TimeBlock, 'id' | 'isCompleted'>, scheduleType: 'bootcamp' | 'growth' | 'rest') => void;
  onUpdateTimeBlock: (updatedBlock: TimeBlock, scheduleType: 'bootcamp' | 'growth' | 'rest') => void;
  onDeleteTimeBlock: (id: string, scheduleType: 'bootcamp' | 'growth' | 'rest') => void;
}

const Settings: React.FC<SettingsProps> = (props) => {
  const {
    enableTransitionAlarm, setEnableTransitionAlarm,
    enableBlockStartAlarm, setEnableBlockStartAlarm,
    alarmVolume, setAlarmVolume,
    transitionAlarmMinutes, setTransitionAlarmMinutes,
    ngnToUsdRate, setNgnToUsdRate,
    playSound, notificationPermission, requestNotificationPermission,
    bootcampTimeBlocks, growthTimeBlocks, restTimeBlocks,
    onAddTimeBlock, onUpdateTimeBlock, onDeleteTimeBlock
  } = props;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<TimeBlock | null>(null);
  const [currentScheduleType, setCurrentScheduleType] = useState<'bootcamp' | 'growth' | 'rest'>('bootcamp');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Routine');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [description, setDescription] = useState('');
  
  const handleTestAlarm = () => {
    if (notificationPermission !== 'granted') {
      requestNotificationPermission();
    }
    if (Tone.context.state !== 'running') Tone.start();
    new Notification("Test Notification", { body: "This is how you will be alerted." });
    playSound('blockStart');
    setTimeout(() => playSound('transition'), 1500);
  };

  const handleOpenForm = (block: TimeBlock | null, scheduleType: 'bootcamp' | 'growth' | 'rest') => {
    setCurrentScheduleType(scheduleType);
    if (block) {
      setEditingBlock(block);
      setTitle(block.title);
      setCategory(block.category);
      setStartTime(block.startTime);
      setEndTime(block.endTime);
      setDescription(block.description || '');
    } else {
      setEditingBlock(null);
      setTitle('');
      setCategory('Routine');
      setStartTime('');
      setEndTime('');
      setDescription('');
    }
    setIsFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBlock) {
      onUpdateTimeBlock({ id: editingBlock.id, title, category, startTime, endTime, description }, currentScheduleType);
    } else {
      onAddTimeBlock({ title, category, startTime, endTime, description }, currentScheduleType);
    }
    setIsFormOpen(false);
  };

  // Backup system handlers
  const handleImportData = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await importDataFromFile(file);
    } catch (error) {
      console.error('Import failed:', error);
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRestoreAutoBackup = async () => {
    if (confirm('This will restore your data from the latest auto-backup. Continue?')) {
      try {
        await restoreFromAutoBackup();
      } catch (error) {
        console.error('Auto-backup restore failed:', error);
        alert('No auto-backups found or restore failed.');
      }
    }
  };

  return (
    <>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">Settings</h2>

        <div className="max-w-2xl mx-auto space-y-8">
          {/* Currency Exchange Rate */}
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 space-y-6">
            <h3 className="text-xl font-bold text-green-300 flex items-center">
              <span className="text-2xl mr-3">💱</span>
              Currency Exchange Rate
            </h3>
            
            <div className="bg-gray-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-medium text-white">NGN to USD Rate</p>
                  <p className="text-sm text-gray-400">Current rate: ₦{ngnToUsdRate.toLocaleString()} = $1</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-green-400">₦{ngnToUsdRate.toLocaleString()}</p>
                  <p className="text-sm text-gray-400">per $1 USD</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <input
                  type="number"
                  value={ngnToUsdRate}
                  onChange={(e) => setNgnToUsdRate(Number(e.target.value))}
                  min="1"
                  max="10000"
                  step="1"
                  className="flex-1 p-3 rounded-lg bg-gray-600 border border-gray-500 text-white focus:border-green-400 focus:outline-none"
                  placeholder="Enter new rate"
                />
                <button
                  onClick={() => {
                    // Quick rate presets
                    const currentRate = ngnToUsdRate;
                    const newRate = prompt(`Current rate: ₦${currentRate}\nEnter new NGN to USD rate:`, currentRate.toString());
                    if (newRate && !isNaN(Number(newRate)) && Number(newRate) > 0) {
                      setNgnToUsdRate(Number(newRate));
                    }
                  }}
                  className="px-4 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors duration-300"
                >
                  Update
                </button>
              </div>
              
              <div className="mt-4 flex flex-wrap gap-2">
                <p className="text-sm text-gray-400 mb-2 w-full">Quick presets:</p>
                {[1400, 1500, 1600, 1700, 1800].map(rate => (
                  <button
                    key={rate}
                    onClick={() => setNgnToUsdRate(rate)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors duration-200 ${
                      ngnToUsdRate === rate 
                        ? 'bg-green-600 text-white' 
                        : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                    }`}
                  >
                    ₦{rate}
                  </button>
                ))}
              </div>
              
              <div className="mt-4 p-3 bg-blue-900/30 rounded-lg border border-blue-700/50">
                <p className="text-sm text-blue-300">
                  <span className="font-semibold">💡 Tip:</span> This rate affects all currency conversions in your wishlist and savings calculations. Update it regularly for accurate tracking!
                </p>
              </div>
            </div>
          </div>

          {/* Real-Time Alarms & Notifications */}
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 space-y-6">
            <h3 className="text-xl font-bold text-indigo-300">Real-Time Alarms & Notifications</h3>
            
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-white">Transition Alarm ({transitionAlarmMinutes} mins before)</p>
                <p className="text-sm text-gray-400">Get notified before each block ends.</p>
              </div>
              <ToggleSwitch checked={enableTransitionAlarm} onChange={setEnableTransitionAlarm} />
            </div>

            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium text-white">Block Start Alarm</p>
                <p className="text-sm text-gray-400">Immediate notification when a block begins.</p>
              </div>
              <ToggleSwitch checked={enableBlockStartAlarm} onChange={setEnableBlockStartAlarm} />
            </div>

            <div>
              <p className="font-medium text-white mb-2">Alarm Volume</p>
              <input type="range" min="-60" max="0" step="1" value={alarmVolume} onChange={(e) => setAlarmVolume(Number(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer range-lg accent-blue-500" />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>Silent</span>
                <span>Max</span>
              </div>
            </div>
            
            <button onClick={handleTestAlarm} className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-lg hover:opacity-90 transition-opacity">
              Test Real Alarm System
            </button>
            
            {notificationPermission !== 'granted' && (
              <p className="text-xs text-center text-yellow-400">Desktop notifications are not enabled. Click the test button to be prompted.</p>
            )}
          </div>

          {/* Advanced Schedule Editor */}
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 space-y-4">
            <h3 className="text-xl font-bold text-indigo-300">Advanced Schedule Editor</h3>
            <p className="text-sm text-gray-400">Edit your daily schedules with detailed mission instructions.</p>
            
            <Accordion title="Bootcamp Day" subtitle="Monday, Tuesday, Wednesday">
              <ScheduleEditor timeBlocks={bootcampTimeBlocks} onDelete={(id) => onDeleteTimeBlock(id, 'bootcamp')} onOpenForm={(block) => handleOpenForm(block, 'bootcamp')} />
            </Accordion>
            
            <Accordion title="Growth Day" subtitle="Thursday, Friday, Saturday">
              <ScheduleEditor timeBlocks={growthTimeBlocks} onDelete={(id) => onDeleteTimeBlock(id, 'growth')} onOpenForm={(block) => handleOpenForm(block, 'growth')} />
            </Accordion>

            <Accordion title="Review & Rest Day" subtitle="Sunday">
              <ScheduleEditor timeBlocks={restTimeBlocks} onDelete={(id) => onDeleteTimeBlock(id, 'rest')} onOpenForm={(block) => handleOpenForm(block, 'rest')} />
            </Accordion>
          </div>
        </div>

        {/* Data Backup & Sync Section */}
        <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl">
          <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
            <span className="text-3xl mr-3">💾</span>
            Data Backup & Sync
          </h3>
          
          <div className="space-y-6">
            {/* Export Data */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-2 flex items-center">
                <span className="text-xl mr-2">📤</span>
                Export Data
              </h4>
              <p className="text-gray-300 mb-4">Download all your data as a backup file</p>
              <button
                onClick={exportDataAsFile}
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
                onChange={handleImportData}
                className="hidden"
                ref={fileInputRef}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors duration-300 flex items-center space-x-2"
              >
                <span>📂</span>
                <span>Upload Backup</span>
              </button>
            </div>

            {/* Auto-Backup Status */}
            <div className="bg-gray-700 rounded-xl p-4">
              <h4 className="text-lg font-semibold text-white mb-2 flex items-center">
                <span className="text-xl mr-2">🔄</span>
                Auto-Backup
              </h4>
              <p className="text-gray-300 mb-4">Automatic backups are created every 30 minutes and when you leave the app</p>
              <div className="flex space-x-3">
                <button
                  onClick={handleRestoreAutoBackup}
                  className="px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition-colors duration-300 flex items-center space-x-2"
                >
                  <span>⏮️</span>
                  <span>Restore Latest</span>
                </button>
                <div className="flex items-center space-x-2 text-green-400">
                  <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
                  <span className="text-sm">Auto-backup active</span>
                </div>
              </div>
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
        </div>
      </div>

      {/* Form Modal for Editing/Adding Time Blocks */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70" onClick={() => setIsFormOpen(false)}>
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-4">{editingBlock ? 'Edit Time Block' : 'Add New Time Block'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white" required />
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Mission Instructions (Optional)" className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white" rows={2} />
              <select value={category} onChange={e => setCategory(e.target.value as Category)} className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white">
                <option value="Coding">Coding</option>
                <option value="Creative">Creative</option>
                <option value="Fitness">Fitness</option>
                <option value="Personal Growth">Personal Growth</option>
                <option value="Routine">Routine</option>
              </select>
              <div className="flex gap-4">
                <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white" required />
                <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white" required />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                <button type="button" onClick={() => setIsFormOpen(false)} className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700">Cancel</button>
                <button type="submit" className="px-6 py-3 bg-teal-500 text-white font-bold rounded-lg hover:bg-teal-600">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Settings;