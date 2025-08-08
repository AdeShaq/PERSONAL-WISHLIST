// src/components/ScheduleEditor.tsx

import React from 'react';
import { TimeBlock, Category } from '../types';

interface ScheduleEditorProps {
  timeBlocks: TimeBlock[];
  onOpenForm: (block: TimeBlock | null) => void;
  onDelete: (id: string) => void;
}

const ScheduleEditor: React.FC<ScheduleEditorProps> = ({ timeBlocks, onOpenForm, onDelete }) => {
  
  const formatTime12Hour = (time24hr: string) => {
    if (!time24hr) return 'N/A';
    const [hour, minute] = time24hr.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const categoryColors: Record<Category, string> = {
    'Coding': 'border-l-4 border-blue-500',
    'Creative': 'border-l-4 border-purple-500',
    'Fitness': 'border-l-4 border-green-500',
    'Personal Growth': 'border-l-4 border-orange-500',
    'Routine': 'border-l-4 border-gray-500',
  };

  return (
    <div className="space-y-3 p-2">
      {timeBlocks.length > 0 ? (
        timeBlocks.map(block => (
          <div key={block.id} className={`bg-gray-700/50 p-3 rounded-lg flex items-center justify-between group ${categoryColors[block.category]}`}>
            <div>
              <p className="font-semibold text-white">{block.title}</p>
              <p className="text-sm text-gray-400">{formatTime12Hour(block.startTime)} - {formatTime12Hour(block.endTime)}</p>
              {block.description && <p className="text-xs text-gray-300 mt-1 italic">"{block.description}"</p>}
            </div>
            <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => onOpenForm(block)} 
                className="p-2 rounded-full hover:bg-yellow-500/20 text-yellow-400"
                aria-label={`Edit ${block.title}`}
                title="Edit"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
              </button>
              <button 
                onClick={() => onDelete(block.id)} 
                className="p-2 rounded-full hover:bg-red-500/20 text-red-400"
                aria-label={`Delete ${block.title}`}
                title="Delete"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        ))
      ) : (
        <p className="text-center text-gray-500 py-4">No schedule blocks defined.</p>
      )}
      <button 
        onClick={() => onOpenForm(null)}
        className="w-full mt-2 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        Add New Block
      </button>
    </div>
  );
};

export default ScheduleEditor;