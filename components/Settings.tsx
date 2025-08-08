// src/components/Settings.tsx

import React, { useState } from 'react';
import * as Tone from 'tone';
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
  playSound: (soundType: 'blockStart' | 'transition') => void;
  notificationPermission: NotificationPermission;
  requestNotificationPermission: () => void;
  bootcampTimeBlocks: TimeBlock[];
  focusTimeBlocks: TimeBlock[];
  onAddTimeBlock: (block: Omit<TimeBlock, 'id' | 'isCompleted'>, scheduleType: 'bootcamp' | 'focus') => void;
  onUpdateTimeBlock: (updatedBlock: TimeBlock, scheduleType: 'bootcamp' | 'focus') => void;
  onDeleteTimeBlock: (id: string, scheduleType: 'bootcamp' | 'focus') => void;
}

const Settings: React.FC<SettingsProps> = (props) => {
  const {
    enableTransitionAlarm, setEnableTransitionAlarm,
    enableBlockStartAlarm, setEnableBlockStartAlarm,
    alarmVolume, setAlarmVolume,
    transitionAlarmMinutes, setTransitionAlarmMinutes,
    playSound, notificationPermission, requestNotificationPermission,
    bootcampTimeBlocks, focusTimeBlocks,
    onAddTimeBlock, onUpdateTimeBlock, onDeleteTimeBlock
  } = props;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<TimeBlock | null>(null);
  const [currentScheduleType, setCurrentScheduleType] = useState<'bootcamp' | 'focus'>('bootcamp');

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

  const handleOpenForm = (block: TimeBlock | null, scheduleType: 'bootcamp' | 'focus') => {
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

  return (
    <>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">Settings</h2>

        <div className="max-w-2xl mx-auto space-y-8">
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
              <ScheduleEditor timeBlocks={focusTimeBlocks} onDelete={(id) => onDeleteTimeBlock(id, 'focus')} onOpenForm={(block) => handleOpenForm(block, 'focus')} />
            </Accordion>

            <Accordion title="Review & Rest Day" subtitle="Sunday">
              <div className="text-center p-4">
                <p className="text-gray-300">This day is for rest and planning. No schedule to edit.</p>
              </div>
            </Accordion>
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