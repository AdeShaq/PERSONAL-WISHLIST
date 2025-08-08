import React, { useState } from 'react';
import { Reminder } from './ReminderModal';

interface ReminderListProps {
  reminders: Reminder[];
  onEdit: (reminder: Reminder) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
}

const ReminderList: React.FC<ReminderListProps> = ({ reminders, onEdit, onDelete, onToggleActive }) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatRecurringDays = (days: string[]) => {
    if (days.length === 7) return 'Every day';
    if (days.length === 0) return '';
    
    const dayMap: { [key: string]: string } = {
      monday: 'Mon',
      tuesday: 'Tue',
      wednesday: 'Wed',
      thursday: 'Thu',
      friday: 'Fri',
      saturday: 'Sat',
      sunday: 'Sun'
    };
    
    return days.map(day => dayMap[day]).join(', ');
  };

  const getNextOccurrence = (reminder: Reminder) => {
    if (!reminder.isRecurring && reminder.date) {
      const reminderDate = new Date(`${reminder.date}T${reminder.time}`);
      const now = new Date();
      if (reminderDate > now) {
        return formatDate(reminder.date);
      } else {
        return 'Past due';
      }
    }
    
    if (reminder.isRecurring && reminder.recurringDays.length > 0) {
      const now = new Date();
      const today = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
      const dayMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      
      // Find next occurrence
      for (let i = 0; i < 7; i++) {
        const checkDay = (today + i) % 7;
        const dayName = dayMap[checkDay];
        
        if (reminder.recurringDays.includes(dayName)) {
          if (i === 0) {
            // Today - check if time has passed
            const [hours, minutes] = reminder.time.split(':').map(Number);
            const reminderTime = new Date();
            reminderTime.setHours(hours, minutes, 0, 0);
            
            if (reminderTime > now) {
              return 'Today';
            }
          } else if (i === 1) {
            return 'Tomorrow';
          } else {
            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + i);
            return nextDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
          }
        }
      }
    }
    
    return 'Not scheduled';
  };

  const filteredReminders = reminders.filter(reminder => {
    if (filter === 'active') return reminder.isActive;
    if (filter === 'inactive') return !reminder.isActive;
    return true;
  });

  const sortedReminders = [...filteredReminders].sort((a, b) => {
    // Active reminders first
    if (a.isActive !== b.isActive) {
      return a.isActive ? -1 : 1;
    }
    
    // Then by next occurrence
    const aNext = getNextOccurrence(a);
    const bNext = getNextOccurrence(b);
    
    if (aNext === 'Today' && bNext !== 'Today') return -1;
    if (bNext === 'Today' && aNext !== 'Today') return 1;
    if (aNext === 'Tomorrow' && bNext !== 'Tomorrow' && bNext !== 'Today') return -1;
    if (bNext === 'Tomorrow' && aNext !== 'Tomorrow' && aNext !== 'Today') return 1;
    
    return a.title.localeCompare(b.title);
  });

  if (reminders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">⏰</div>
        <h3 className="text-xl font-semibold text-gray-300 mb-2">No Reminders Yet</h3>
        <p className="text-gray-400">Create your first reminder to get started!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Buttons */}
      <div className="flex justify-center space-x-2">
        {[
          { key: 'all', label: 'All', count: reminders.length },
          { key: 'active', label: 'Active', count: reminders.filter(r => r.isActive).length },
          { key: 'inactive', label: 'Inactive', count: reminders.filter(r => !r.isActive).length }
        ].map(filterOption => (
          <button
            key={filterOption.key}
            onClick={() => setFilter(filterOption.key as any)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === filterOption.key
                ? 'bg-purple-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {filterOption.label} ({filterOption.count})
          </button>
        ))}
      </div>

      {/* Reminders List */}
      <div className="grid gap-4">
        {sortedReminders.map(reminder => (
          <div
            key={reminder.id}
            className={`bg-gray-800 border rounded-xl p-6 transition-all duration-200 hover:shadow-lg ${
              reminder.isActive 
                ? 'border-purple-500 shadow-purple-500/20' 
                : 'border-gray-600 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {/* Title and Status */}
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-white">{reminder.title}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    reminder.isActive 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-600 text-gray-300'
                  }`}>
                    {reminder.isActive ? 'Active' : 'Inactive'}
                  </span>
                  {reminder.isRecurring && (
                    <span className="px-2 py-1 bg-blue-600 text-white rounded-full text-xs font-medium">
                      🔄 Recurring
                    </span>
                  )}
                </div>

                {/* Description */}
                {reminder.description && (
                  <p className="text-gray-300 mb-3">{reminder.description}</p>
                )}

                {/* Schedule Info */}
                <div className="space-y-2">
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-400">🕐</span>
                      <span className="text-white font-medium">{formatTime(reminder.time)}</span>
                    </div>
                    
                    {reminder.isRecurring ? (
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-400">📅</span>
                        <span className="text-white">{formatRecurringDays(reminder.recurringDays)}</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-400">📅</span>
                        <span className="text-white">{formatDate(reminder.date)}</span>
                      </div>
                    )}
                  </div>

                  {/* Next Occurrence */}
                  <div className="flex items-center space-x-2 text-sm">
                    <span className="text-gray-400">⏭️</span>
                    <span className={`font-medium ${
                      getNextOccurrence(reminder) === 'Today' 
                        ? 'text-green-400' 
                        : getNextOccurrence(reminder) === 'Tomorrow'
                        ? 'text-yellow-400'
                        : getNextOccurrence(reminder) === 'Past due'
                        ? 'text-red-400'
                        : 'text-gray-300'
                    }`}>
                      Next: {getNextOccurrence(reminder)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => onToggleActive(reminder.id)}
                  className={`p-2 rounded-lg transition-colors ${
                    reminder.isActive
                      ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                  title={reminder.isActive ? 'Deactivate' : 'Activate'}
                >
                  {reminder.isActive ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.5a2.5 2.5 0 010 5H9m4.5-5H15a2.5 2.5 0 010 5h-1.5m-4-5v5m4-5v5" />
                    </svg>
                  )}
                </button>

                <button
                  onClick={() => onEdit(reminder)}
                  className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  title="Edit"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>

                <button
                  onClick={() => onDelete(reminder.id)}
                  className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                  title="Delete"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReminderList;