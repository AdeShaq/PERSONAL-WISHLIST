import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ProjectTask, ProjectStatus } from '../types';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import ProjectTaskOptionsModal from './ProjectTaskOptionsModal'; // Import the new modal
gsap.registerPlugin(Draggable);

interface ProjectTrackerProps {
  tasks: ProjectTask[];
  onAddTask: (description: string, status: ProjectStatus) => void;
  onUpdateTask: (updatedTask: ProjectTask) => void;
  onDeleteTask: (id: string) => void;
}

const ProjectTracker: React.FC<ProjectTrackerProps> = ({ tasks, onAddTask, onUpdateTask, onDeleteTask }) => {
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  const [showAddTaskForm, setShowAddTaskForm] = useState(false);
  const [selectedTaskForOptions, setSelectedTaskForOptions] = useState<ProjectTask | null>(null);

  const columnRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const taskRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const draggableInstances = useRef<Draggable[]>([]);

  const getTasksByStatus = (status: ProjectStatus) => {
    return tasks.filter(task => task.status === status);
  };

  const handleAddTaskSubmit = (status: ProjectStatus) => {
    if (newTaskDescription.trim()) {
      onAddTask(newTaskDescription.trim(), status);
      setNewTaskDescription('');
      setShowAddTaskForm(false);
    }
  };

  const handleEditTask = (task: ProjectTask) => {
    setSelectedTaskForOptions(task);
  };

  const handleSaveEdit = () => {
    if (editingTask && newTaskDescription.trim()) {
      onUpdateTask({ ...editingTask, description: newTaskDescription.trim() });
      setEditingTask(null);
      setNewTaskDescription('');
      setShowAddTaskForm(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setNewTaskDescription('');
    setShowAddTaskForm(false);
  };

  const handleDragStart = useCallback((target: HTMLElement, taskId: string) => {
    gsap.to(target, { scale: 1.05, autoAlpha: 0.8 });
    target.style.zIndex = '1000';
  }, []);

  const SWIPE_THRESHOLD = 150; // Pixels to swipe before it's considered a delete

  const handleDragEnd = useCallback((target: HTMLElement, taskId: string, draggable: Draggable) => {
    gsap.to(target, { scale: 1, autoAlpha: 1, zIndex: 1 });

    let newStatus: ProjectStatus | null = null;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const draggedDistanceX = Math.abs(draggable.startX - draggable.endX);
    const draggedDistanceY = Math.abs(draggable.startY - draggable.endY);

    let droppedInColumn = false;
    for (const status of ['pending', 'in-progress', 'completed'] as ProjectStatus[]) {
      const column = columnRefs.current[status];
      if (column && draggable.hitTest(column, '50%')) {
        newStatus = status;
        droppedInColumn = true;
        break;
      }
    }

    if (droppedInColumn && newStatus && newStatus !== task.status) {
      onUpdateTask({ ...task, status: newStatus });
    } else if (!droppedInColumn && draggedDistanceX > SWIPE_THRESHOLD && draggedDistanceX > draggedDistanceY) {
      // Only delete if the task is in 'in-progress' or 'completed' status
      if (task.status === 'in-progress' || task.status === 'completed') {
        onDeleteTask(taskId);
        gsap.to(target, { x: (draggable.endX > draggable.startX ? window.innerWidth : -window.innerWidth), opacity: 0, duration: 0.5, onComplete: () => {
          // No need to filter tasks here, onDeleteTask handles state update
        }});
      } else {
        // Snap back if it's a 'pending' task and swiped
        gsap.to(target, { x: 0, y: 0, duration: 0.3 });
      }
    } else {
      // Snap back to original position if not dropped into a valid new column or swiped
      gsap.to(target, { x: 0, y: 0, duration: 0.3 });
    }
  }, [tasks, onUpdateTask, onDeleteTask]);

  useEffect(() => {
    if (draggableInstances.current.length > 0) {
      draggableInstances.current.forEach(d => d.kill());
      draggableInstances.current = [];
    }

    // Collect elements that are currently in the DOM and correspond to active tasks
    const activeTaskElements: HTMLElement[] = [];
    tasks.forEach(task => {
        const el = taskRefs.current[task.id];
        // Only include elements that are actually mounted and are either in-progress or completed
        if (el && document.body.contains(el) && (task.status === 'in-progress' || task.status === 'completed')) {
            activeTaskElements.push(el);
        }
    });

    if (activeTaskElements.length > 0) {
      const newDraggables = Draggable.create(activeTaskElements, { // Use activeTaskElements
        bounds: ".project-board",
        edgeResistance: 0.65,
        type: "x,y",
        onDragStart: function() { handleDragStart(this.target, this.target.id); },
        onDragEnd: function() { handleDragEnd(this.target, this.target.id, this); },
        onClick: function() { // This onClick will only fire for draggable items
          const task = tasks.find(t => t.id === this.target.id);
          if (task && task.status !== 'completed') { // Modal only for pending/in-progress
            setSelectedTaskForOptions(task);
          }
        },
        liveSnap: {
          points: (trigger, self) => {
            const snaps: { x: number; y: number }[] = [];
            // Add robust checks for 'self' and 'self.y' to prevent TypeError
            if (!self || typeof self.y === 'undefined' || typeof self.x === 'undefined') {
              console.warn("Draggable 'self' or its coordinates are undefined in liveSnap points. Skipping snap point calculation.");
              return snaps;
            }

            for (const status of ['pending', 'in-progress', 'completed'] as ProjectStatus[]) {
              const column = columnRefs.current[status];
              // Add null check for column before accessing its properties
              if (column && document.body.contains(column)) {
                const bounds = column.getBoundingClientRect();
                snaps.push({ x: bounds.left + bounds.width / 2, y: self.y });
              }
            }
            return snaps;
          },
          radius: 50
        }
      });
      draggableInstances.current = newDraggables;
    }

    return () => {
      if (draggableInstances.current.length > 0) {
        draggableInstances.current.forEach(d => d.kill());
        draggableInstances.current = [];
      }
    };
  }, [tasks, handleDragStart, handleDragEnd]);

  const getTaskColor = (status: ProjectStatus) => {
    switch (status) {
      case 'pending': return 'bg-red-500/20 text-red-300 border-red-400';
      case 'in-progress': return 'bg-yellow-500/20 text-yellow-300 border-yellow-400';
      case 'completed': return 'bg-green-500/20 text-green-300 border-green-400';
      default: return 'bg-gray-600/20 text-gray-300 border-gray-400';
    }
  };

  const renderColumn = (status: ProjectStatus) => (
    <div
      ref={el => columnRefs.current[status] = el}
      className="flex-1 min-w-[280px] bg-gray-700/50 rounded-lg p-4 flex flex-col shadow-inner"
    >
      <h4 className="text-xl font-bold text-white mb-4 text-center">
        {status === 'pending' ? 'To Do' : status === 'in-progress' ? 'In Progress' : 'Done'}
      </h4>
      <div className="flex-grow space-y-3 overflow-y-auto custom-scrollbar pr-2">
        {getTasksByStatus(status).map(task => (
          <div
            key={task.id}
            id={task.id}
            ref={el => taskRefs.current[task.id] = el}
            className={`relative p-3 rounded-lg border ${getTaskColor(task.status)} ${
              task.status === 'completed' ? 'cursor-default' : 'cursor-pointer' // Cursor for click
            } ${
              (task.status === 'in-progress' || task.status === 'completed') ? 'cursor-grab active:cursor-grabbing' : '' // Cursor for drag
            }`}
            onClick={() => {
              // Only open modal for 'pending' or 'in-progress' tasks
              // For draggable items (in-progress, completed), Draggable's onClick handles it.
              // For non-draggable items (pending), this onClick handles it.
              if (task.status !== 'completed') {
                setSelectedTaskForOptions(task);
              }
            }}
          >
            <p className="text-white text-base break-words">{task.description}</p>
          </div>
        ))}
        {getTasksByStatus(status).length === 0 && (
          <p className="text-center text-gray-400 text-sm py-4">No tasks in this column.</p>
        )}
      </div>
      {/* Conditionally render the "Add Task" button only for the 'pending' column */}
      {status === 'pending' && (
        <button
          onClick={() => {
            setEditingTask(null);
            setNewTaskDescription('');
            setShowAddTaskForm(true);
          }}
          className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-300"
        >
          Add Task to To Do
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-white mb-4">Project Tracker (Kanban Board)</h3>

      {showAddTaskForm && (
        <div className="bg-gray-700/50 p-4 rounded-lg mb-6 space-y-3">
          <h4 className="text-lg font-bold text-white">{editingTask ? 'Edit Task' : 'Add New Task'}</h4>
          <textarea
            value={newTaskDescription}
            onChange={(e) => setNewTaskDescription(e.target.value)}
            placeholder="Enter task description..."
            className="w-full p-2 rounded-lg bg-gray-600 border border-gray-500 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-400 outline-none"
            rows={3}
          />
          <div className="flex justify-end gap-3">
            <button
              onClick={handleCancelEdit}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-300"
            >
              Cancel
            </button>
            {editingTask ? (
              <button
                onClick={handleSaveEdit}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-300"
              >
                Save Changes
              </button>
            ) : (
              <button
                onClick={() => handleAddTaskSubmit('pending')}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-300"
              >
                Add Task
              </button>
            )}
          </div>
        </div>
      )}

      <div className="project-board flex flex-col lg:flex-row gap-6 overflow-x-auto pb-4">
        {renderColumn('pending')}
        {renderColumn('in-progress')}
        {renderColumn('completed')}
      </div>

      {/* Project Task Options Modal */}
      <ProjectTaskOptionsModal
        isOpen={selectedTaskForOptions !== null}
        onClose={() => setSelectedTaskForOptions(null)}
        task={selectedTaskForOptions}
        onMoveTask={onUpdateTask}
        onDeleteTask={onDeleteTask}
      />
    </div>
  );
};

export default ProjectTracker;
