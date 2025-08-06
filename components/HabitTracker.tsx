import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react'; // Added useRef
import { Habit } from '../types';
import { gsap } from 'gsap';

interface HabitTrackerProps {
  habits: Habit[];
  onAddHabit: (name: string) => void;
  onToggleHabitDay: (habitId: string, date: string) => void;
  onDeleteHabit: (id: string) => void;
}

const HabitTracker: React.FC<HabitTrackerProps> = ({ habits, onAddHabit, onToggleHabitDay, onDeleteHabit }) => {
  const [newHabitName, setNewHabitName] = useState('');
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date()); // Tracks the start of the week being viewed

  const formRef = useRef<HTMLDivElement>(null);

  // Calculate the start of the current week (Sunday)
  useEffect(() => {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 for Sunday, 1 for Monday, etc.
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0); // Normalize to start of day
    setCurrentWeekStart(startOfWeek);
  }, []);

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Generate dates for the current week
  const weekDates = useMemo(() => {
    const dates: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(currentWeekStart.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, [currentWeekStart]);

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newHabitName.trim()) {
      onAddHabit(newHabitName.trim());
      setNewHabitName('');
      if (formRef.current) {
        gsap.to(formRef.current, { opacity: 0, height: 0, duration: 0.3, onComplete: () => {
          formRef.current!.style.display = 'none';
        }});
      }
    }
  };

  const getStreak = useCallback((completionDates: string[]): number => {
    if (completionDates.length === 0) return 0;

    const sortedDates = [...completionDates].map(d => new Date(d)).sort((a, b) => a.getTime() - b.getTime());
    let streak = 0;
    let lastDate: Date | null = null;

    // Check today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    // If today is completed
    if (sortedDates.some(d => d.toDateString() === today.toDateString())) {
      streak = 1;
      lastDate = today;
    } else if (sortedDates.some(d => d.toDateString() === yesterday.toDateString())) {
      // If not today, but yesterday was completed, start from there
      streak = 1;
      lastDate = yesterday;
    } else {
      // No recent completion, streak is 0
      return 0;
    }

    // Iterate backwards from the most recent relevant date
    for (let i = sortedDates.length - 1; i >= 0; i--) {
      const currentDate = sortedDates[i];
      currentDate.setHours(0, 0, 0, 0);

      if (lastDate && currentDate.toDateString() === lastDate.toDateString()) {
        continue; // Skip the same day if already counted
      }

      const prevDay = new Date(lastDate || today); // Use today if lastDate is null (first iteration)
      prevDay.setDate(prevDay.getDate() - 1);
      prevDay.setHours(0, 0, 0, 0);

      if (currentDate.toDateString() === prevDay.toDateString()) {
        streak++;
        lastDate = currentDate;
      } else if (currentDate.getTime() < prevDay.getTime()) {
        // If there's a gap, break the streak
        break;
      }
    }
    return streak;
  }, []);

  const handlePrevWeek = () => {
    setCurrentWeekStart(prev => {
      const newDate = new Date(prev);
      newDate.setDate(prev.getDate() - 7);
      return newDate;
    });
  };

  const handleNextWeek = () => {
    setCurrentWeekStart(prev => {
      const newDate = new Date(prev);
      newDate.setDate(prev.getDate() + 7);
      return newDate;
    });
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-white mb-4">Habit Tracker</h3>

      <button
        onClick={() => {
          if (formRef.current) {
            if (formRef.current.style.display === 'none' || formRef.current.style.display === '') {
              formRef.current.style.display = 'block';
              gsap.fromTo(formRef.current, { opacity: 0, height: 0 }, { opacity: 1, height: 'auto', duration: 0.3 });
            } else {
              gsap.to(formRef.current, { opacity: 0, height: 0, duration: 0.3, onComplete: () => {
                formRef.current!.style.display = 'none';
              }});
            }
          }
        }}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-300 mb-6"
      >
        {formRef.current?.style.display === 'block' ? 'Cancel Add Habit' : 'Add New Habit'}
      </button>

      <div ref={formRef} style={{ display: 'none' }} className="bg-gray-700/50 p-4 rounded-lg mb-6 space-y-3">
        <h4 className="text-lg font-bold text-white">Add New Habit</h4>
        <form onSubmit={handleAddHabit} className="flex gap-3">
          <input
            type="text"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
            placeholder="e.g., Drink 2L water, Meditate 10 min"
            className="flex-grow p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-green-400 outline-none"
            required
          />
          <button
            type="submit"
            className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-300"
          >
            Add Habit
          </button>
        </form>
      </div>

      {habits.length === 0 ? (
        <p className="text-center text-gray-400 py-8">No habits added yet. Start tracking your consistency!</p>
      ) : (
        <div className="space-y-6">
          {/* Week Navigation */}
          <div className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
            <button onClick={handlePrevWeek} className="p-2 rounded-full hover:bg-gray-600 text-gray-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <span className="text-lg font-semibold text-white">
              {weekDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {weekDates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <button onClick={handleNextWeek} className="p-2 rounded-full hover:bg-gray-600 text-gray-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>

          {/* Habit List */}
          <div className="overflow-x-auto custom-scrollbar">
            <table className="min-w-full divide-y divide-gray-700">
              <thead>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-400 uppercase tracking-wider w-1/3">Habit</th>
                  {daysOfWeek.map(day => (
                    <th key={day} className="px-2 py-2 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {day}
                    </th>
                  ))}
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Streak</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {habits.map(habit => {
                  const streak = getStreak(habit.completionDates);
                  return (
                    <tr key={habit.id} className="bg-gray-700/30 hover:bg-gray-700/50 transition-colors duration-200">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-white">{habit.name}</td>
                      {weekDates.map(date => {
                        const dateString = date.toISOString().split('T')[0];
                        const isCompleted = habit.completionDates.includes(dateString);
                        const isFutureDate = date.getTime() > new Date().setHours(23,59,59,999); // Cannot check off future dates

                        return (
                          <td key={dateString} className="px-2 py-3 whitespace-nowrap text-center">
                            <button
                              onClick={() => {
                                if (!isFutureDate) {
                                  onToggleHabitDay(habit.id, dateString);
                                }
                              }}
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200
                                ${isCompleted ? 'bg-green-500 text-white' : 'bg-gray-600 text-gray-400'}
                                ${isFutureDate ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-90'}
                              `}
                              disabled={isFutureDate}
                              aria-label={`Mark ${habit.name} as ${isCompleted ? 'incomplete' : 'complete'} on ${date.toDateString()}`}
                            >
                              {isCompleted && (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              )}
                            </button>
                          </td>
                        );
                      })}
                      <td className="px-4 py-3 whitespace-nowrap text-center text-lg font-bold text-teal-400">
                        {streak}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center">
                        <button
                          onClick={() => onDeleteHabit(habit.id)}
                          className="p-2 rounded-full text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-colors duration-200"
                          aria-label={`Delete ${habit.name} habit`}
                          title="Delete Habit"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default HabitTracker;
