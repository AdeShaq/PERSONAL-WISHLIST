import React, { useState, useEffect, useMemo } from 'react';
import { TimeBlock, AggregatedWeeklyGoal, IndividualGoal, Category } from '../types'; // Import IndividualGoal and Category
import { gsap } from 'gsap';

interface DashboardProps {
  timeBlocks: TimeBlock[];
  weeklyGoals: AggregatedWeeklyGoal[];
  individualGoals: IndividualGoal[]; // Added individualGoals prop
  currentBlock: TimeBlock | null;
  nextBlock: TimeBlock | null;
  timeToNextBlock: number | null; // in milliseconds
  onUpdateWeeklyGoalProgress: (goalId: string, progressChange: number) => void; // Added handler for weekly goal progress
}

const Dashboard: React.FC<DashboardProps> = ({
  timeBlocks,
  weeklyGoals,
  individualGoals, // Destructure individualGoals
  currentBlock,
  nextBlock,
  timeToNextBlock,
  onUpdateWeeklyGoalProgress, // Destructure handler
}) => {
  const [countdownString, setCountdownString] = useState('');
  const [showAllGoals, setShowAllGoals] = useState(false); // State for showing all weekly goals

  // Helper to format time to 12-hour format
  const formatTime12Hour = (time24hr: string) => {
    const [hour, minute] = time24hr.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  // Define color mapping for categories (must match Scheduler.tsx)
  const categoryColors: Record<Category, string> = {
    'Coding': 'bg-blue-600',
    'Creative': 'bg-purple-600',
    'Fitness': 'bg-green-600',
    'Personal Growth': 'bg-orange-600',
    'Routine': 'bg-gray-600',
  };

  const getCategoryColorClass = (category: Category) => {
    return categoryColors[category] || 'bg-gray-500'; // Fallback color
  };

  useEffect(() => {
    if (timeToNextBlock === null || timeToNextBlock <= 0) {
      setCountdownString('No upcoming blocks today.');
      return;
    }

    const calculateAndSetCountdown = () => {
      const now = new Date().getTime();
      if (!nextBlock) {
        setCountdownString('No upcoming blocks today.');
        return;
      }

      const [nextHour, nextMin] = nextBlock.startTime.split(':').map(Number);
      const targetDate = new Date();
      targetDate.setHours(nextHour, nextMin, 0, 0);

      if (targetDate.getTime() < now) {
        targetDate.setDate(targetDate.getDate() + 1);
      }

      const difference = targetDate.getTime() - now;

      if (difference <= 0) {
        setCountdownString('Now!');
        return;
      }

      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      let countdownParts: string[] = [];
      if (hours > 0) countdownParts.push(`${hours}h`);
      if (minutes > 0) countdownParts.push(`${minutes}m`);
      if (seconds > 0 || countdownParts.length === 0) countdownParts.push(`${seconds}s`);

      setCountdownString(countdownParts.join(' '));
    };

    const interval = setInterval(calculateAndSetCountdown, 1000);
    calculateAndSetCountdown(); // Initial call
    return () => clearInterval(interval);
  }, [nextBlock, timeToNextBlock]); // Depend on nextBlock and timeToNextBlock

  // Determine which weekly goals to display based on showAllGoals state
  const displayedWeeklyGoals = useMemo(() => {
    return showAllGoals ? weeklyGoals : weeklyGoals.slice(0, 3);
  }, [weeklyGoals, showAllGoals]);

  // Handler for updating weekly goal progress
  const handleProgressChange = (goalId: string, change: number) => {
    onUpdateWeeklyGoalProgress(goalId, change);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
        Dashboard Overview
      </h2>

      <div className="flex flex-col lg:flex-row gap-8"> {/* Main flex container for two columns */}
        {/* Left Column: Current/Next Block & Individual Goals */}
        <div className="lg:w-1/2 flex flex-col space-y-8">
          {/* Current and Next Block */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6"> {/* Removed mb-8 as it's now inside flex-col */}
            <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 flex flex-col items-center justify-center text-center">
              <h3 className="text-xl font-bold text-white mb-3">Current Block</h3>
              {currentBlock ? (
                <div className={`p-4 rounded-lg w-full ${getCategoryColorClass(currentBlock.category)}`}>
                  <p className="text-lg font-semibold text-white">{currentBlock.title}</p>
                  <p className="text-sm text-white/80">{formatTime12Hour(currentBlock.startTime)} - {formatTime12Hour(currentBlock.endTime)}</p>
                </div>
              ) : (
                <p className="text-gray-400">No active block.</p>
              )}
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 flex flex-col items-center justify-center text-center">
              <h3 className="text-xl font-bold text-white mb-3">Countdown to Next Block</h3>
              {nextBlock ? (
                <>
                  <div className={`p-4 rounded-lg w-full mb-3 ${getCategoryColorClass(nextBlock.category)}`}>
                    <p className="text-lg font-semibold text-white">{nextBlock.title}</p>
                    <p className="text-sm text-white/80">Starts at {formatTime12Hour(nextBlock.startTime)}</p>
                  </div>
                  <p className="text-4xl font-extrabold text-teal-300">{countdownString}</p>
                </>
              ) : (
                <p className="text-gray-400">{countdownString}</p>
              )}
            </div>
          </div>

          {/* Individual Goals Section */}
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 flex-grow">
            <h2 className="text-2xl font-bold text-white mb-4">Individual Goals</h2>
            {individualGoals.length > 0 ? (
              <ul className="space-y-3">
                {individualGoals.map(goal => (
                  <li key={goal.id} className="bg-gray-700/50 p-3 rounded-lg flex justify-between items-center">
                    <span className="text-gray-300">{goal.name}</span>
                    <span className="text-teal-300 font-semibold">{goal.progress} / {goal.target} {goal.unit}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-400">No individual goals set yet. Go to Tracking to add some!</p>
            )}
          </div>
        </div>

        {/* Right Column: Weekly Goals - Made sticky and scrollable */}
        <div className="lg:w-1/2 lg:sticky lg:top-8 h-[calc(100vh-10rem)] overflow-y-auto custom-scrollbar"> {/* Adjusted height and added custom-scrollbar */}
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-4">Weekly Goals</h2>
            {weeklyGoals.length > 0 ? (
              <ul className="space-y-4">
                {displayedWeeklyGoals.map(goal => {
                  const progressPercentage = goal.targetProgress > 0 ? (goal.currentProgress / goal.targetProgress) * 100 : 0;
                  const progressBarColor = progressPercentage >= 100 ? 'bg-green-500' : 'bg-blue-500';
                  return (
                    <li key={goal.id} className="bg-gray-700/50 p-4 rounded-lg">
                      <h3 className="text-lg font-semibold text-white">{goal.title}</h3>
                      <p className="text-sm text-gray-400">{goal.category}</p> {/* Assuming category is part of AggregatedWeeklyGoal */}
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-teal-300 font-bold">{goal.currentProgress} / {goal.targetProgress} {goal.unit}</span>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleProgressChange(goal.id, 1)}
                            className="bg-green-600 text-white p-1 rounded-full hover:bg-green-700 transition"
                            aria-label={`Increase progress for ${goal.title}`}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleProgressChange(goal.id, -1)}
                            className="bg-red-600 text-white p-1 rounded-full hover:bg-red-700 transition"
                            aria-label={`Decrease progress for ${goal.title}`}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <div className="w-full bg-gray-600 rounded-full h-2.5 mt-2">
                        <div
                          className="bg-teal-500 h-2.5 rounded-full"
                          style={{ width: `${(goal.currentProgress / goal.targetProgress) * 100}%` }}
                        ></div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-gray-400">No weekly goals defined yet. Schedule your time blocks to generate them!</p>
            )}
            {weeklyGoals.length > 3 && (
              <button
                onClick={() => setShowAllGoals(!showAllGoals)}
                className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200 w-full"
              >
                {showAllGoals ? 'Show Less' : 'Show All Goals'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
