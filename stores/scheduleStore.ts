import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TimeBlock, AggregatedWeeklyGoal } from '../types';
import { bootcampDaySchedule, growthDaySchedule, restDaySchedule, calculateWeeklyTargets } from '../constants';

interface ScheduleState {
  selectedScheduleType: 'bootcamp' | 'growth' | 'rest';
  bootcampTimeBlocks: TimeBlock[];
  growthTimeBlocks: TimeBlock[];
  restTimeBlocks: TimeBlock[];
  weeklyGoals: AggregatedWeeklyGoal[];
  customScheduleTypes: {
    [key: string]: { name: string; description: string; days: string[]; timeBlocks: TimeBlock[] };
  };
  setSelectedScheduleType: (type: 'bootcamp' | 'growth' | 'rest') => void;
  addTimeBlock: (block: Omit<TimeBlock, 'id' | 'isCompleted'>, scheduleType: 'bootcamp' | 'growth' | 'rest') => void;
  updateTimeBlock: (updatedBlock: TimeBlock, scheduleType: 'bootcamp' | 'growth' | 'rest') => void;
  deleteTimeBlock: (id: string, scheduleType: 'bootcamp' | 'growth' | 'rest') => void;
  markBlockComplete: (blockId: string) => void;
  updateWeeklyGoalProgress: (goalId: string, progressChange: number) => void;
  createCustomSchedule: (scheduleId: string, name: string, description: string, days: string[], timeBlocks: TimeBlock[]) => void;
  deleteCustomSchedule: (scheduleId: string) => void;
  resetSchedules: () => void;
}

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set, get) => ({
      selectedScheduleType: 'bootcamp',
      bootcampTimeBlocks: bootcampDaySchedule.map(b => ({ ...b, isCompleted: false })),
      growthTimeBlocks: growthDaySchedule.map(b => ({ ...b, isCompleted: false })),
      restTimeBlocks: restDaySchedule.map(b => ({ ...b, isCompleted: false })),
      weeklyGoals: calculateWeeklyTargets(),
      customScheduleTypes: {},
      setSelectedScheduleType: (type) => set({ selectedScheduleType: type }),
      addTimeBlock: (block, scheduleType) =>
        set((state) => {
          const newBlock = { ...block, id: `tb-${Date.now()}`, isCompleted: false };
          const updater = (prev: TimeBlock[]) => [...prev, newBlock].sort((a, b) => a.startTime.localeCompare(b.startTime));
          if (scheduleType === 'bootcamp') return { bootcampTimeBlocks: updater(state.bootcampTimeBlocks) };
          if (scheduleType === 'growth') return { growthTimeBlocks: updater(state.growthTimeBlocks) };
          if (scheduleType === 'rest') return { restTimeBlocks: updater(state.restTimeBlocks) };
          return {};
        }),
      updateTimeBlock: (updatedBlock, scheduleType) =>
        set((state) => {
          const updater = (prev: TimeBlock[]) => prev.map(b => (b.id === updatedBlock.id ? updatedBlock : b)).sort((a, b) => a.startTime.localeCompare(b.startTime));
          if (scheduleType === 'bootcamp') return { bootcampTimeBlocks: updater(state.bootcampTimeBlocks) };
          if (scheduleType === 'growth') return { growthTimeBlocks: updater(state.growthTimeBlocks) };
          if (scheduleType === 'rest') return { restTimeBlocks: updater(state.restTimeBlocks) };
          return {};
        }),
      deleteTimeBlock: (id, scheduleType) =>
        set((state) => {
          const updater = (prev: TimeBlock[]) => prev.filter(b => b.id !== id);
          if (scheduleType === 'bootcamp') return { bootcampTimeBlocks: updater(state.bootcampTimeBlocks) };
          if (scheduleType === 'growth') return { growthTimeBlocks: updater(state.growthTimeBlocks) };
          if (scheduleType === 'rest') return { restTimeBlocks: updater(state.restTimeBlocks) };
          return {};
        }),
      markBlockComplete: (blockId) =>
        set((state) => {
          const { selectedScheduleType } = get();
          const updateBlocks = (blocks: TimeBlock[]) =>
            blocks.map(block =>
              block.id === blockId ? { ...block, isCompleted: true } : block
            );

          if (selectedScheduleType === 'bootcamp') return { bootcampTimeBlocks: updateBlocks(state.bootcampTimeBlocks) };
          if (selectedScheduleType === 'growth') return { growthTimeBlocks: updateBlocks(state.growthTimeBlocks) };
          if (selectedScheduleType === 'rest') return { restTimeBlocks: updateBlocks(state.restTimeBlocks) };
          return {};
        }),
      updateWeeklyGoalProgress: (goalId, progressChange) =>
        set((state) => ({
          weeklyGoals: state.weeklyGoals.map(goal =>
            goal.id === goalId
              ? { ...goal, currentProgress: Math.max(0, goal.currentProgress + progressChange) }
              : goal
          ),
        })),
      createCustomSchedule: (scheduleId, name, description, days, timeBlocks) =>
        set((state) => ({
          customScheduleTypes: {
            ...state.customScheduleTypes,
            [scheduleId]: { name, description, days, timeBlocks },
          },
        })),
      deleteCustomSchedule: (scheduleId) =>
        set((state) => {
          const updated = { ...state.customScheduleTypes };
          delete updated[scheduleId];
          return { customScheduleTypes: updated };
        }),
      resetSchedules: () =>
        set({
          bootcampTimeBlocks: bootcampDaySchedule.map(b => ({ ...b, isCompleted: false })),
          growthTimeBlocks: growthDaySchedule.map(b => ({ ...b, isCompleted: false })),
          restTimeBlocks: restDaySchedule.map(b => ({ ...b, isCompleted: false })),
          weeklyGoals: calculateWeeklyTargets(),
        }),
    }),
    {
      name: 'pwst-schedule-storage',
    }
  )
);
