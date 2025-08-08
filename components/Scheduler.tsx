import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { TimeBlock, Category } from '../types';
import { bootcampDaySchedule, growthDaySchedule, restDaySchedule } from '../constants'; 
import { gsap } from 'gsap';
import TimeBlockForm from './TimeBlockForm';
import CurrentBlockModal from './CurrentBlockModal';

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
  selectedScheduleType: 'bootcamp' | 'growth' | 'rest';
  onSelectScheduleType: (type: 'bootcamp' | 'growth' | 'rest') => void;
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
  const [selectedBlockForModal, setSelectedBlockForModal] = useState<TimeBlock | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setCurrentDayOfWeek(new Date().getDay()), 60000);
    return () => clearInterval(interval);
  }, []);

  const currentSchedule = useMemo(() => timeBlocks, [timeBlocks]);

  const categoryBgColors: Record<Category, string> = {
    'Coding': 'bg-sky-500/20 border-sky-500/40 hover:bg-sky-500/30',
    'Creative': 'bg-purple-500/20 border-purple-500/40 hover:bg-purple-500/30',
    'Fitness': 'bg-green-500/20 border-green-500/40 hover:bg-green-500/30',
    'Personal Growth': 'bg-orange-500/20 border-orange-500/40 hover:bg-orange-500/30',
    'Routine': 'bg-slate-500/20 border-slate-500/40 hover:bg-slate-500/30',
  };

  const scheduleTitles: Record<'bootcamp' | 'growth' | 'rest', string> = {
    bootcamp: 'Bootcamp Day',
    growth: 'Growth Day',
    rest: 'Rest Day',
  };

  const formatTime12Hour = (time24hr: string) => {
    const [hour, minute] = time24hr.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  useEffect(() => {
    const updateTimeLineAndAlarms = () => {
      // <-- FIX: Restored the logic to calculate the red line's position.
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

      if (timelineRef.current) {
        const totalContentHeight = 24 * 60 * 1.5;
        const pixelsPerMinute = totalContentHeight / (24 * 60);
        const newPosition = currentMinutes * pixelsPerMinute;
        setCurrentTimeLinePosition(newPosition);
      }

      // Alarm logic remains here
      if (enableAlarms && !isSunday) {
        currentSchedule.forEach(block => {
          const [startHour, startMin] = block.startTime.split(':').map(Number);
          const [endHour, endMin] = block.endTime.split(':').map(Number);
          
          const blockStartMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMin, 0).getTime();
          let blockEndMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endHour, endMin, 0).getTime();

          if (endHour === 0 && endMin === 0) {
            blockEndMs = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0).getTime();
          }

          const currentTimeMs = now.getTime();
          const hardStopAlarmId = `${block.id}-hard-stop-${blockEndMs}`;
          if (currentTimeMs >= blockEndMs && currentTimeMs < blockEndMs + 1000 && !firedAlarmsRef.current.has(hardStopAlarmId)) {
            playSound('hardStop');
            firedAlarmsRef.current.add(hardStopAlarmId);
          }

          const transitionPointMs = blockEndMs - (transitionAlarmMinutes * 60 * 1000);
          const transitionAlarmId = `${block.id}-transition-${transitionPointMs}`;
          if (currentTimeMs >= transitionPointMs && currentTimeMs < transitionPointMs + 1000 && !firedAlarmsRef.current.has(transitionAlarmId)) {
            playSound('transition');
            firedAlarmsRef.current.add(transitionAlarmId);
          }
        });
      }
    };

    const interval = setInterval(updateTimeLineAndAlarms, 1000);
    updateTimeLineAndAlarms();
    return () => clearInterval(interval);
  }, [currentSchedule, enableAlarms, transitionAlarmMinutes, playSound, isSunday]);


  useEffect(() => {
    if (scrollContainerRef.current) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const totalDayMinutes = 24 * 60;
      const pixelsPerMinute = (24 * 60 * 1.5) / totalDayMinutes;
      const scrollToY = currentMinutes * pixelsPerMinute - (scrollContainerRef.current.offsetHeight / 3);

      gsap.to(scrollContainerRef.current, {
        scrollTop: scrollToY,
        duration: 1.5,
        ease: "power2.out",
        delay: 0.5
      });
    }
  }, [timeBlocks]);

  const getBlockStyle = (block: TimeBlock) => {
    const [startHour, startMin] = block.startTime.split(':').map(Number);
    const [endHour, endMin] = block.endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    let endMinutes = endHour * 60 + endMin;
    if (endHour === 0 && endMin === 0) endMinutes = 24 * 60;

    const durationMinutes = endMinutes - startMinutes;
    const pixelsPerMinute = 1.5;
    const gapInPixels = 4;

    const topPosition = startMinutes * pixelsPerMinute;
    const height = (durationMinutes * pixelsPerMinute) - gapInPixels;

    return {
      top: `${topPosition}px`,
      height: `${Math.max(0, height)}px`,
      minHeight: '46px',
    };
  };

  const renderTimeLabels = () => {
    const labels = [];
    const pixelsPerMinute = 1.5;
    for (let i = 0; i <= 24; i++) {
      const topPosition = i * 60 * pixelsPerMinute;
      labels.push(
        <div key={`time-${i}`} className="absolute left-0 w-14 text-right pr-2 text-xs text-gray-400 -translate-y-1/2" style={{ top: `${topPosition}px` }}>
          {formatTime12Hour(`${i}:00`)}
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
  
  const handleCloseTimeBlockModal = () => setIsTimeBlockModalOpen(false);
  const handleOpenBlockDetailsModal = (block: TimeBlock) => setSelectedBlockForModal(block);
  const handleCloseBlockDetailsModal = () => setSelectedBlockForModal(null);

  const handleSaveTimeBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle || !blockStartTime || !blockEndTime) {
      setAlertMessage('Please fill in all fields.');
      setShowAlert(true);
      return;
    }
    const newBlock: Omit<TimeBlock, 'id'> = { title: blockTitle, category: blockCategory, startTime: blockStartTime, endTime: blockEndTime };
    if (editingTimeBlock) {
      onUpdateTimeBlock({ ...newBlock, id: editingTimeBlock.id });
    } else {
      onAddTimeBlock(newBlock);
    }
    handleCloseTimeBlockModal();
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-8 text-center">
        Daily Scheduler
      </h2>

      <div className="flex justify-center space-x-2 md:space-x-4 mb-8">
        <button onClick={() => onSelectScheduleType('bootcamp')} className={`px-4 py-2 md:px-6 md:py-3 rounded-lg font-medium transition-colors duration-200 ${selectedScheduleType === 'bootcamp' ? 'bg-teal-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'}`}>
          Bootcamp Day
        </button>
        <button onClick={() => onSelectScheduleType('growth')} className={`px-4 py-2 md:px-6 md:py-3 rounded-lg font-medium transition-colors duration-200 ${selectedScheduleType === 'growth' ? 'bg-teal-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'}`}>
          Growth Day
        </button>
        <button onClick={() => onSelectScheduleType('rest')} className={`px-4 py-2 md:px-6 md:py-3 rounded-lg font-medium transition-colors duration-200 ${selectedScheduleType === 'rest' ? 'bg-teal-600 text-white shadow-md' : 'text-gray-300 hover:bg-gray-700'}`}>
          Rest Day
        </button>
      </div>

      <div className="relative bg-gray-900/50 border border-gray-700 rounded-2xl shadow-lg p-4 md:p-6 overflow-hidden h-[70vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-white text-center flex-grow">
              {scheduleTitles[selectedScheduleType]} Schedule
            </h3>
            <button onClick={() => handleOpenTimeBlockModal()} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300 flex-shrink-0">
                Add Block
            </button>
        </div>

        <div ref={scrollContainerRef} className="relative w-full flex-grow overflow-y-auto custom-scrollbar pr-2">
            <div ref={timelineRef} className="relative w-full" style={{ height: `${24 * 60 * 1.5}px`}}>
              {renderTimeLabels()}

              {currentSchedule.map(block => (
                <div
                  key={block.id}
                  className={`absolute left-16 right-0 rounded-lg p-3 text-white shadow-lg flex flex-col justify-center group cursor-pointer border backdrop-blur-sm transition-colors duration-200 ${categoryBgColors[block.category]}`}
                  style={getBlockStyle(block)}
                  onClick={() => handleOpenBlockDetailsModal(block)}
                >
                  <div className="flex-grow">
                      <h4 className="font-bold text-white leading-tight">{block.title}</h4>
                      <p className="text-xs text-gray-300 mt-1">
                        {formatTime12Hour(block.startTime)} - {formatTime12Hour(block.endTime)}
                      </p>
                  </div>
                  
                  <p className="text-xs font-semibold text-gray-400 mt-2">{block.category}</p>

                  <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button onClick={(e) => { e.stopPropagation(); handleOpenTimeBlockModal(block); }} className="p-1.5 rounded-full text-white bg-gray-900/60 hover:bg-yellow-500/80" title="Edit Block">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); onDeleteTimeBlock(block.id); }} className="p-1.5 rounded-full text-white bg-gray-900/60 hover:bg-red-500/80" title="Delete Block">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                  </div>
                </div>
              ))}

              <div className="absolute left-14 right-0 h-0.5 bg-red-500 z-10" style={{ top: `${currentTimeLinePosition}px` }}>
                <div className="absolute -left-1.5 -top-1.5 w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="absolute left-4 -top-3 text-red-400 text-xs font-bold">
                  {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                </span>
              </div>
            </div>
        </div>
      </div>

      {isTimeBlockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70" onClick={handleCloseTimeBlockModal}>
            {/* Modal content remains unchanged */}
        </div>
      )}

      {showAlert && <CustomAlert message={alertMessage} onClose={() => setShowAlert(false)} />}
      
      <CurrentBlockModal isOpen={!!selectedBlockForModal} onClose={handleCloseBlockDetailsModal} block={selectedBlockForModal} />
    </div>
  );
};

export default Scheduler;