// src/components/Dashboard.tsx

import React, { useState, useEffect, useMemo } from 'react';
import { TimeBlock, Habit, Book, ProjectTask, GOMYCODEModule, AggregatedWeeklyGoal } from '../types';
import { gsap } from 'gsap';

// A small, reusable progress bar component for the new UI
const ProgressBar: React.FC<{ progress: number }> = ({ progress }) => {
  const progressPercentage = Math.min(100, Math.max(0, progress));
  return (
    <div className="w-full bg-gray-500/30 rounded-full h-2 mt-1">
      <div
        className="bg-blue-500 h-2 rounded-full"
        style={{ width: `${progressPercentage}%` }}
      ></div>
    </div>
  );
};

interface DashboardProps {
  timeBlocks: TimeBlock[];
  weeklyGoals: AggregatedWeeklyGoal[];
  habits: Habit[];
  books: Book[];
  projectTasks: ProjectTask[];
  gomycodeModules: GOMYCODEModule[];
  currentBlock: TimeBlock | null;
  nextBlock: TimeBlock | null;
  onMarkComplete: (blockId: string) => void;
  onViewDetails: (block: TimeBlock) => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  timeBlocks,
  weeklyGoals,
  habits,
  books,
  projectTasks,
  gomycodeModules,
  currentBlock,
  nextBlock,
  onMarkComplete,
  onViewDetails,
}) => {
  const [countdownString, setCountdownString] = useState('');

  const formatTime12Hour = (time24hr: string) => {
    if (!time24hr) return '';
    const [hour, minute] = time24hr.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  useEffect(() => {
    if (!nextBlock) {
      setCountdownString('No upcoming blocks today.');
      return;
    }

    const calculateAndSetCountdown = () => {
      const now = new Date().getTime();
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

      const hours = Math.floor(difference / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setCountdownString(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
    };

    const interval = setInterval(calculateAndSetCountdown, 1000);
    calculateAndSetCountdown();
    return () => clearInterval(interval);
  }, [nextBlock]);

  // --- Calculations for UI based on Screenshot ---

  // Daily Completion
  const dailyCompletion = useMemo(() => {
    // Schedule Progress
    const totalBlocksToday = timeBlocks.length;
    const completedBlocksToday = timeBlocks.filter(b => b.isCompleted).length;
    const scheduleProgress = totalBlocksToday > 0 ? (completedBlocksToday / totalBlocksToday) * 100 : 0;

    // Habits Today
    const todayISO = new Date().toISOString().split('T')[0];
    const totalHabits = habits.length;
    const completedHabitsToday = habits.filter(h => h.completionDates.includes(todayISO)).length;
    
    return {
      scheduleProgress,
      habitsCompleted: completedHabitsToday,
      habitsTotal: totalHabits,
    };
  }, [timeBlocks, habits]);

  // Weekly Goal Progress
  const weeklyGoalProgress = useMemo(() => {
    const gomycodeGoal = weeklyGoals.find(g => g.title.includes("GOMYCODE"));
    const gymGoal = weeklyGoals.find(g => g.title === "Gym Session");
    
    const booksFinished = books.filter(b => b.currentPage > 0 && b.currentPage === b.totalPages).length;
    const portfolioPieces = projectTasks.filter(t => t.status === 'completed').length;

    return {
      gomycodeCurrent: gomycodeGoal?.currentProgress.toFixed(0) || 0,
      gomycodeTarget: gomycodeGoal?.targetProgress.toFixed(0) || 30, // Default target from screenshot
      gymCurrent: gymGoal?.currentProgress.toFixed(0) || 0,
      gymTarget: gymGoal?.targetProgress.toFixed(0) || 3, // Default target from screenshot
      booksCurrent: booksFinished,
      booksTarget: 3, // Target from screenshot
      portfolioCurrent: portfolioPieces,
      portfolioTarget: 2, // Target from screenshot
    };
  }, [weeklyGoals, books, projectTasks]);

  return (
    <div className="max-w-md mx-auto space-y-8">
      {/* Now Focusing On Card */}
      {currentBlock ? (
        <div className="bg-gray-800 border border-gray-700/50 rounded-2xl shadow-lg p-6 text-center">
          <p className="text-sm font-medium text-gray-400">Now Focusing On</p>
          <h2 className="text-3xl font-bold text-blue-300 my-2">{currentBlock.title}</h2>
          <p className="text-lg text-gray-300">{formatTime12Hour(currentBlock.startTime)} - {formatTime12Hour(currentBlock.endTime)}</p>
          <div className="flex gap-4 mt-6">
            <button
              onClick={() => onViewDetails(currentBlock)}
              className="flex-1 px-4 py-3 bg-gray-700 text-white font-bold rounded-lg hover:bg-gray-600 transition-colors duration-300"
            >
              View Details
            </button>
            <button
              onClick={() => onMarkComplete(currentBlock.id)}
              disabled={currentBlock.isCompleted}
              className="flex-1 px-4 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors duration-300 disabled:bg-green-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {currentBlock.isCompleted ? 'Completed' : 'Mark Complete'}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gray-800 border border-gray-700/50 rounded-2xl shadow-lg p-6 text-center">
            <h2 className="text-xl font-bold text-gray-300">No Active Block</h2>
            <p className="text-gray-400 mt-2">Enjoy your break!</p>
        </div>
      )}

      {/* Countdown to Next Block */}
      {nextBlock && (
        <div className="text-center">
            <p className="text-sm text-gray-400">Countdown to Next Block</p>
            <p className="text-5xl font-extrabold text-white my-1">{countdownString}</p>
            <p className="text-sm text-gray-400">until {nextBlock.title}</p>
        </div>
      )}

      {/* Daily Completion Card */}
      <div className="bg-gray-800 border border-gray-700/50 rounded-2xl shadow-lg p-6 space-y-4">
        <h3 className="text-xl font-bold text-white">Daily Completion</h3>
        <div>
          <div className="flex justify-between items-center text-gray-300">
            <span>Schedule Progress</span>
            <span className="font-semibold">{dailyCompletion.scheduleProgress.toFixed(0)}%</span>
          </div>
          <ProgressBar progress={dailyCompletion.scheduleProgress} />
        </div>
        <div>
          <div className="flex justify-between items-center text-gray-300">
            <span>Habits Today</span>
            <span className="font-semibold">{dailyCompletion.habitsCompleted}/{dailyCompletion.habitsTotal}</span>
          </div>
          <ProgressBar progress={(dailyCompletion.habitsCompleted / (dailyCompletion.habitsTotal || 1)) * 100} />
        </div>
      </div>
      
      {/* Weekly Goal Progress Card */}
      <div className="bg-gray-800 border border-gray-700/50 rounded-2xl shadow-lg p-6 space-y-3">
        <h3 className="text-xl font-bold text-white mb-4">Weekly Goal Progress</h3>
        <div className="flex justify-between items-center text-gray-300 text-lg">
          <span>GOMYCODE Progress</span>
          <span className="font-bold text-white">{weeklyGoalProgress.gomycodeCurrent} / {weeklyGoalProgress.gomycodeTarget}</span>
        </div>
        <div className="flex justify-between items-center text-gray-300 text-lg">
          <span>Gym Sessions</span>
          <span className="font-bold text-white">{weeklyGoalProgress.gymCurrent} / {weeklyGoalProgress.gymTarget}</span>
        </div>
        <div className="flex justify-between items-center text-gray-300 text-lg">
          <span>Books Finished</span>
          <span className="font-bold text-white">{weeklyGoalProgress.booksCurrent} / {weeklyGoalProgress.booksTarget}</span>
        </div>
        <div className="flex justify-between items-center text-gray-300 text-lg">
          <span>Portfolio Pieces Presented</span>
          <span className="font-bold text-white">{weeklyGoalProgress.portfolioCurrent} / {weeklyGoalProgress.portfolioTarget}</span>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;