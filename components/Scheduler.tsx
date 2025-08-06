import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { TimeBlock, Category } from '../types';
import { bootcampDaySchedule, focusDaySchedule } from '../constants'; // Import the schedules
import { gsap } from 'gsap';
import TimeBlockForm from './TimeBlockForm';
import CurrentBlockModal from './CurrentBlockModal';

// Define a simple custom message component instead of alert
const CustomAlert: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black bg-opacity-70">
      <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-xl p-6 max-w-sm w-full text-center">
        <p className="text-white text-lg mb-6">{message}</p>
        <button
          onClick={onClose}
          className="px-6 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors duration-200"
        >
          OK
        </button>
      </div>
    </div>
  );
};

interface SchedulerProps {
  timeBlocks: TimeBlock[];
  selectedScheduleType: 'bootcamp' | 'focus';
  onSelectScheduleType: (type: 'bootcamp' | 'focus') => void;
  onAddTimeBlock: (block: Omit<TimeBlock, 'id'>) => void;
  onUpdateTimeBlock: (updatedBlock: TimeBlock) => void;
  onDeleteTimeBlock: (id: string) => void;
  enableAlarms: boolean;
  transitionAlarmMinutes: number;
  playSound: (soundType: 'hardStop' | 'transition') => void;
}

const Scheduler: React.FC<SchedulerProps> = ({
  timeBlocks,
  selectedScheduleType,
  onSelectScheduleType,
  onAddTimeBlock,
  onUpdateTimeBlock,
  onDeleteTimeBlock,
  enableAlarms,
  transitionAlarmMinutes,
  playSound,
}) => {
  const [currentTimeLinePosition, setCurrentTimeLinePosition] = useState(0);
  const timelineRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [currentDayOfWeek, setCurrentDayOfWeek] = useState(new Date().getDay());
  const isSunday = currentDayOfWeek === 0;

  const [isTimeBlockModalOpen, setIsTimeBlockModalOpen] = useState(false);
  const [editingTimeBlock, setEditingTimeBlock] = useState<TimeBlock | null>(null);
  const [blockTitle, setBlockTitle] = useState('');
  const [blockCategory, setBlockCategory] = useState<Category>('Routine');
  const [blockStartTime, setBlockStartTime] = useState('');
  const [blockEndTime, setBlockEndTime] = useState('');

  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const firedAlarmsRef = useRef<Set<string>>(new Set());

  // New state for the modal that shows block details
  const [selectedBlockForModal, setSelectedBlockForModal] = useState<TimeBlock | null>(null);

  useEffect(() => {
    const updateDay = () => {
      setCurrentDayOfWeek(new Date().getDay());
    };
    const interval = setInterval(updateDay, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const currentSchedule = useMemo(() => {
    return timeBlocks;
  }, [timeBlocks]);

  const categoryColors: Record<Category, string> = {
    'Coding': 'bg-blue-600',
    'Creative': 'bg-purple-600',
    'Fitness': 'bg-green-600',
    'Personal Growth': 'bg-orange-600',
    'Routine': 'bg-gray-600',
  };

  const formatTime12Hour = (time24hr: string) => {
    const [hour, minute] = time24hr.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  useEffect(() => {
    const updateTimeLineAndAlarms = () => {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

      if (timelineRef.current && scrollContainerRef.current) {
        const totalContentHeight = 24 * 60 * 1.5;
        const pixelsPerMinute = totalContentHeight / (24 * 60);
        const newPosition = currentMinutes * pixelsPerMinute;
        setCurrentTimeLinePosition(newPosition);
      }

      if (enableAlarms && !isSunday) {
        currentSchedule.forEach(block => {
          const [startHour, startMin] = block.startTime.split(':').map(Number);
          const [endHour, endMin] = block.endTime.split(':').map(Number);
          const now = new Date();

          const blockStartMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMin, 0).getTime();
          let blockEndMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endHour, endMin, 0).getTime();

          if (endHour === 0 && endMin === 0) {
            blockEndMs = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0).getTime();
          }

          const currentTimeMs = now.getTime();

          const hardStopAlarmId = `${block.id}-hard-stop-${blockEndMs}`;
          if (
            currentTimeMs >= blockEndMs &&
            currentTimeMs < blockEndMs + 1000 &&
            !firedAlarmsRef.current.has(hardStopAlarmId)
          ) {
            playSound('hardStop');
            firedAlarmsRef.current.add(hardStopAlarmId);
          }

          const transitionPointMs = blockEndMs - (transitionAlarmMinutes * 60 * 1000);
          const transitionAlarmId = `${block.id}-transition-${transitionPointMs}`;
          if (
            currentTimeMs >= transitionPointMs &&
            currentTimeMs < transitionPointMs + 1000 &&
            !firedAlarmsRef.current.has(transitionAlarmId)
          ) {
            playSound('transition');
            firedAlarmsRef.current.add(transitionAlarmId);
          }
        });

        const oneHourAgo = now.getTime() - (60 * 60 * 1000);
        firedAlarmsRef.current.forEach(alarmId => {
          const parts = alarmId.split('-');
          const timestamp = parseInt(parts[parts.length - 1], 10);
          if (timestamp < oneHourAgo) {
            firedAlarmsRef.current.delete(alarmId);
          }
        });
      }
    };

    const interval = setInterval(updateTimeLineAndAlarms, 1000);
    updateTimeLineAndAlarms();
    return () => clearInterval(interval);
  }, [currentSchedule, enableAlarms, transitionAlarmMinutes, playSound, isSunday]);


  useEffect(() => {
    if (scrollContainerRef.current && !isSunday) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const totalDayMinutes = 24 * 60;
      const pixelsPerMinute = (scrollContainerRef.current.scrollHeight || 1500) / totalDayMinutes;
      const scrollToY = currentMinutes * pixelsPerMinute - (scrollContainerRef.current.offsetHeight / 3);

      gsap.to(scrollContainerRef.current, {
        scrollTop: scrollToY,
        duration: 1.5,
        ease: "power2.out",
        delay: 0.5
      });
    }
  }, [timeBlocks, isSunday]);

  const getBlockStyle = (block: TimeBlock) => {
    const [startHour, startMin] = block.startTime.split(':').map(Number);
    const [endHour, endMin] = block.endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    let endMinutes = endHour * 60 + endMin;

    if (endHour === 0 && endMin === 0) {
      endMinutes = 24 * 60;
    }

    const durationMinutes = endMinutes - startMinutes;
    const pixelsPerMinute = 1.5;

    const topPosition = startMinutes * pixelsPerMinute;
    const height = durationMinutes * pixelsPerMinute;

    return {
      top: `${topPosition}px`,
      height: `${height}px`,
    };
  };

  const renderTimeLabels = () => {
    const labels = [];
    const pixelsPerMinute = 1.5;

    for (let i = 0; i <= 24; i++) {
      const hour = i % 12 === 0 ? 12 : i % 12;
      const ampm = i < 12 || i === 24 ? 'AM' : 'PM';
      const timeString = `${hour}:00 ${ampm}`;
      const topPosition = i * 60 * pixelsPerMinute;

      labels.push(
        <div key={`time-${i}`} className="absolute left-0 text-xs text-gray-400 -translate-y-1/2" style={{ top: `${topPosition}px` }}>
          {timeString}
        </div>
      );
    }
    return labels;
  };

  const handleOpenTimeBlockModal = (block: TimeBlock | null = null) => {
    setEditingTimeBlock(block);
    if (block) {
      setBlockTitle(block.title);
      setBlockCategory(block.category);
      setBlockStartTime(block.startTime);
      setBlockEndTime(block.endTime);
    } else {
      setBlockTitle('');
      setBlockCategory('Routine');
      setBlockStartTime('');
      setBlockEndTime('');
    }
    setIsTimeBlockModalOpen(true);
  };

  const handleCloseTimeBlockModal = () => {
    setIsTimeBlockModalOpen(false);
    setEditingTimeBlock(null);
  };

  const handleSaveTimeBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle || !blockStartTime || !blockEndTime) {
      setAlertMessage('Please fill in all fields.');
      setShowAlert(true);
      return;
    }

    const newBlock: Omit<TimeBlock, 'id'> = {
      title: blockTitle,
      category: blockCategory,
      startTime: blockStartTime,
      endTime: blockEndTime,
    };

    if (editingTimeBlock) {
      onUpdateTimeBlock({ ...newBlock, id: editingTimeBlock.id });
    } else {
      onAddTimeBlock(newBlock);
    }
    handleCloseTimeBlockModal();
  };

  // Handlers for the block details modal
  const handleOpenBlockDetailsModal = (block: TimeBlock) => {
    setSelectedBlockForModal(block);
  };

  const handleCloseBlockDetailsModal = () => {
    setSelectedBlockForModal(null);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
        Daily Scheduler
      </h2>

      {!isSunday && (
        <div className="flex justify-center space-x-4 mb-8">
          <button
            onClick={() => onSelectScheduleType('bootcamp')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors duration-200 ${
              selectedScheduleType === 'bootcamp' ? 'bg-teal-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            Bootcamp Day
          </button>
          <button
            onClick={() => onSelectScheduleType('focus')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors duration-200 ${
              selectedScheduleType === 'focus' ? 'bg-teal-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'
            }`}
          >
            Focus Day
          </button>
        </div>
      )}

      <div className="relative bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 overflow-hidden h-[70vh] flex flex-col">
        {isSunday ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <h3 className="text-3xl font-bold text-teal-300 mb-4">Happy Rest Day!</h3>
            <p className="text-lg text-gray-400">
              Today is for resting, planning, and arranging. Take a break and recharge.
            </p>
          </div>
        ) : (
          <>
            <h3 className="text-xl font-bold text-white mb-4 text-center">
              {selectedScheduleType === 'bootcamp' ? 'Bootcamp Day Schedule' : 'Focus Day Schedule'}
            </h3>

            <button
              onClick={() => handleOpenTimeBlockModal()}
              className="mb-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300 self-end"
            >
              Add Time Block
            </button>

            <div ref={scrollContainerRef} className="relative w-full flex-grow overflow-y-auto custom-scrollbar pr-2">
              <div ref={timelineRef} className="relative w-full h-[1500px] rounded-lg">
                {renderTimeLabels()}

                {currentSchedule.map(block => (
                  <div
                    key={block.id}
                    className={`absolute left-16 right-0 rounded-md p-2 text-white text-sm shadow-md flex items-center justify-between group cursor-pointer ${categoryColors[block.category]}`}
                    style={{
                      ...getBlockStyle(block),
                    }}
                    onClick={() => handleOpenBlockDetailsModal(block)} // Add onClick to open details modal
                  >
                    <span className="font-semibold">{block.title}</span>
                    <span className="text-xs opacity-80">{formatTime12Hour(block.startTime)} - {formatTime12Hour(block.endTime)}</span>
                    <div className="absolute top-1 right-1 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleOpenTimeBlockModal(block); }}
                        className="p-1 rounded-full text-white bg-gray-900/50 hover:bg-yellow-500/50"
                        title="Edit Block"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteTimeBlock(block.id); }}
                        className="p-1 rounded-full text-white bg-gray-900/50 hover:bg-red-500/50"
                        title="Delete Block"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </div>
                ))}

                <div
                  className="absolute left-0 right-0 h-0.5 bg-red-500 z-10"
                  style={{ top: `${currentTimeLinePosition}px` }}
                >
                  <div className="absolute -left-1.5 -top-1.5 w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="absolute left-4 -top-3 text-red-400 text-xs font-bold">
                    {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {isTimeBlockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl p-6 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-white mb-4">{editingTimeBlock ? 'Edit Time Block' : 'Add New Time Block'}</h2>
            <form onSubmit={handleSaveTimeBlock} className="space-y-4">
              <div>
                <label htmlFor="blockTitle" className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  id="blockTitle"
                  value={blockTitle}
                  onChange={(e) => setBlockTitle(e.target.value)}
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-teal-400 outline-none"
                  required
                />
              </div>
              <div>
                <label htmlFor="blockCategory" className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                <select
                  id="blockCategory"
                  value={blockCategory}
                  onChange={(e) => setBlockCategory(e.target.value as Category)}
                  className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-teal-400 outline-none"
                >
                  <option value="Coding">Coding</option>
                  <option value="Creative">Creative</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Personal Growth">Personal Growth</option>
                  <option value="Routine">Routine</option>
                </select>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label htmlFor="blockStartTime" className="block text-sm font-medium text-gray-300 mb-1">Start Time</label>
                  <input
                    type="time"
                    id="blockStartTime"
                    value={blockStartTime}
                    onChange={(e) => setBlockStartTime(e.target.value)}
                    className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-teal-400 outline-none"
                    required
                  />
                </div>
                <div className="flex-1">
                  <label htmlFor="blockEndTime" className="block text-sm font-medium text-gray-300 mb-1">End Time</label>
                  <input
                    type="time"
                    id="blockEndTime"
                    value={blockEndTime}
                    onChange={(e) => setBlockEndTime(e.target.value)}
                    className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-teal-400 outline-none"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                <button
                  type="button"
                  onClick={handleCloseTimeBlockModal}
                  className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700 transition-colors duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-teal-500 text-white font-bold rounded-lg hover:bg-teal-600 transition-colors duration-300"
                >
                  {editingTimeBlock ? 'Save Changes' : 'Add Block'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAlert && <CustomAlert message={alertMessage} onClose={() => setShowAlert(false)} />}
      
      {/* Block Details Modal */}
      <CurrentBlockModal
        isOpen={!!selectedBlockForModal}
        onClose={handleCloseBlockDetailsModal}
        block={selectedBlockForModal}
      />
    </div>
  );
};

export default Scheduler;