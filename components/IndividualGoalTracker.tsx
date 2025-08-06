import React, { useState } from 'react';
import { IndividualGoal } from '../types';

interface IndividualGoalTrackerProps {
  goals: IndividualGoal[];
  onAddGoal: (goal: Omit<IndividualGoal, 'id' | 'completed'>) => void;
  onUpdateGoal: (goal: IndividualGoal) => void;
  onDeleteGoal: (id: string) => void;
  onToggleCompletion: (id: string) => void;
}

const IndividualGoalTracker: React.FC<IndividualGoalTrackerProps> = ({
  goals,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onToggleCompletion,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<IndividualGoal | null>(null);
  const [name, setName] = useState('');
  const [progress, setProgress] = useState<number>(0);
  const [target, setTarget] = useState<number>(0);
  const [unit, setUnit] = useState('');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || target <= 0 || !unit.trim()) {
      alert('Please fill in all required fields: Name, Target, and Unit.');
      return;
    }

    const goalData = {
      name: name.trim(),
      progress: progress,
      target: target,
      unit: unit.trim(),
    };

    if (editingGoal) {
      onUpdateGoal({ ...editingGoal, ...goalData });
    } else {
      onAddGoal(goalData);
    }
    resetForm();
  };

  const handleEditClick = (goal: IndividualGoal) => {
    setEditingGoal(goal);
    setName(goal.name);
    setProgress(goal.progress);
    setTarget(goal.target);
    setUnit(goal.unit);
    setShowAddForm(true);
  };

  const resetForm = () => {
    setEditingGoal(null);
    setName('');
    setProgress(0);
    setTarget(0);
    setUnit('');
    setShowAddForm(false);
  };

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 max-w-2xl mx-auto">
      <h3 className="text-2xl font-bold text-white mb-4">Individual Goals</h3>

      <button
        onClick={() => setShowAddForm(prev => !prev)}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-300 mb-4"
      >
        {showAddForm ? 'Cancel' : 'Add New Goal'}
      </button>

      {showAddForm && (
        <form onSubmit={handleFormSubmit} className="bg-gray-700/50 p-4 rounded-lg mb-6 space-y-3">
          <h4 className="text-xl font-bold text-white">{editingGoal ? 'Edit Goal' : 'Add New Goal'}</h4>
          <div>
            <label htmlFor="goalName" className="block text-sm font-medium text-gray-300 mb-1">Goal Name</label>
            <input
              type="text"
              id="goalName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-green-400 outline-none"
              placeholder="e.g., Read 10 books"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="goalProgress" className="block text-sm font-medium text-gray-300 mb-1">Current Progress</label>
              <input
                type="number"
                id="goalProgress"
                value={progress === 0 ? '' : progress}
                onChange={(e) => setProgress(parseInt(e.target.value) || 0)}
                className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white focus:ring-2 focus:ring-green-400 outline-none"
                min="0"
              />
            </div>
            <div>
              <label htmlFor="goalTarget" className="block text-sm font-medium text-gray-300 mb-1">Target</label>
              <input
                type="number"
                id="goalTarget"
                value={target === 0 ? '' : target}
                onChange={(e) => setTarget(parseInt(e.target.value) || 0)}
                className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white focus:ring-2 focus:ring-green-400 outline-none"
                min="1"
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="goalUnit" className="block text-sm font-medium text-gray-300 mb-1">Unit</label>
            <input
              type="text"
              id="goalUnit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-green-400 outline-none"
              placeholder="e.g., books, hours, tasks"
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={resetForm} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-300">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-300">
              {editingGoal ? 'Save Changes' : 'Add Goal'}
            </button>
          </div>
        </form>
      )}

      {goals.length > 0 ? (
        <ul className="space-y-3">
          {goals.map(goal => (
            <li
              key={goal.id}
              className={`flex items-center justify-between p-3 rounded-lg
                ${goal.completed ? 'bg-green-600/30 text-green-200' : 'bg-gray-700/50 text-gray-300'}
              `}
            >
              <div className="flex-grow">
                <span className={`text-lg font-medium ${goal.completed ? 'line-through' : ''}`}>
                  {goal.name}
                </span>
                <p className="text-sm text-teal-300 font-semibold">
                  {goal.progress} / {goal.target} {goal.unit}
                </p>
                <div className="w-full bg-gray-600 rounded-full h-2 mt-1">
                  <div
                    className="bg-teal-500 h-2 rounded-full"
                    style={{ width: `${(goal.progress / goal.target) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="flex space-x-2 ml-4">
                <button
                  onClick={() => onToggleCompletion(goal.id)}
                  className={`p-2 rounded-full ${goal.completed ? 'bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500/40' : 'bg-green-500/20 text-green-300 hover:bg-green-500/40'} transition`}
                  aria-label={goal.completed ? `Mark ${goal.name} incomplete` : `Mark ${goal.name} complete`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {goal.completed ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    )}
                  </svg>
                </button>
                <button
                  onClick={() => handleEditClick(goal)}
                  className="p-2 rounded-full bg-blue-500/20 text-blue-300 hover:bg-blue-500/40 transition"
                  aria-label={`Edit ${goal.name}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
                <button
                  onClick={() => onDeleteGoal(goal.id)}
                  className="p-2 rounded-full bg-red-500/20 text-red-300 hover:bg-red-500/40 transition"
                  aria-label={`Delete ${goal.name}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-400 text-center py-4">No individual goals set yet. Add your first goal above!</p>
      )}
    </div>
  );
};

export default IndividualGoalTracker;
