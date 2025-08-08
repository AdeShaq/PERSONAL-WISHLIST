// Data Backup and Sync Utilities for PWST App
// Ensures data persistence and offline functionality

export interface BackupData {
  timestamp: string;
  version: string;
  data: {
    wishlistItems: any[];
    savedAmount: number;
    savingsHistory: any[];
    customCountdowns: any[];
    calculatorHistory: string[];
    reminders: any[];
    bootcampTimeBlocks: any[];
    growthTimeBlocks: any[];
    restTimeBlocks: any[];
    selectedScheduleType: string;
    weeklyGoals: any[];
    individualGoals: any[];
    gomycodeModules: any[];
    books: any[];
    projectTasks: any[];
    habits: any[];
    settings: {
      enableTransitionAlarm: boolean;
      enableBlockStartAlarm: boolean;
      alarmVolume: number;
      transitionAlarmMinutes: number;
      ngnToUsdRate: number;
    };
  };
}

// Get all data from localStorage
export const getAllStorageData = (): BackupData => {
  const data: BackupData = {
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    data: {
      wishlistItems: JSON.parse(localStorage.getItem('wishlistItems') || '[]'),
      savedAmount: JSON.parse(localStorage.getItem('savedAmount') || '0'),
      savingsHistory: JSON.parse(localStorage.getItem('savingsHistory') || '[]'),
      customCountdowns: JSON.parse(localStorage.getItem('customCountdowns') || '[]'),
      calculatorHistory: JSON.parse(localStorage.getItem('calculatorHistory') || '[]'),
      reminders: JSON.parse(localStorage.getItem('reminders') || '[]'),
      bootcampTimeBlocks: JSON.parse(localStorage.getItem('bootcampTimeBlocks') || '[]'),
      growthTimeBlocks: JSON.parse(localStorage.getItem('growthTimeBlocks') || '[]'),
      restTimeBlocks: JSON.parse(localStorage.getItem('restTimeBlocks') || '[]'),
      selectedScheduleType: localStorage.getItem('selectedScheduleType') || 'bootcamp',
      weeklyGoals: JSON.parse(localStorage.getItem('weeklyGoals') || '[]'),
      individualGoals: JSON.parse(localStorage.getItem('individualGoals') || '[]'),
      gomycodeModules: JSON.parse(localStorage.getItem('gomycodeModules') || '[]'),
      books: JSON.parse(localStorage.getItem('books') || '[]'),
      projectTasks: JSON.parse(localStorage.getItem('projectTasks') || '[]'),
      habits: JSON.parse(localStorage.getItem('habits') || '[]'),
      settings: {
        enableTransitionAlarm: JSON.parse(localStorage.getItem('enableTransitionAlarm') || 'true'),
        enableBlockStartAlarm: JSON.parse(localStorage.getItem('enableBlockStartAlarm') || 'true'),
        alarmVolume: JSON.parse(localStorage.getItem('alarmVolume') || '0'),
        transitionAlarmMinutes: parseInt(localStorage.getItem('transitionAlarmMinutes') || '5', 10),
        ngnToUsdRate: JSON.parse(localStorage.getItem('ngnToUsdRate') || '1500'),
      }
    }
  };

  return data;
};

// Restore all data to localStorage
export const restoreAllStorageData = (backupData: BackupData): boolean => {
  try {
    const { data } = backupData;
    
    // Restore all data
    localStorage.setItem('wishlistItems', JSON.stringify(data.wishlistItems));
    localStorage.setItem('savedAmount', JSON.stringify(data.savedAmount));
    localStorage.setItem('savingsHistory', JSON.stringify(data.savingsHistory));
    localStorage.setItem('customCountdowns', JSON.stringify(data.customCountdowns));
    localStorage.setItem('calculatorHistory', JSON.stringify(data.calculatorHistory));
    localStorage.setItem('reminders', JSON.stringify(data.reminders));
    localStorage.setItem('bootcampTimeBlocks', JSON.stringify(data.bootcampTimeBlocks));
    localStorage.setItem('growthTimeBlocks', JSON.stringify(data.growthTimeBlocks));
    localStorage.setItem('restTimeBlocks', JSON.stringify(data.restTimeBlocks));
    localStorage.setItem('selectedScheduleType', data.selectedScheduleType);
    localStorage.setItem('weeklyGoals', JSON.stringify(data.weeklyGoals));
    localStorage.setItem('individualGoals', JSON.stringify(data.individualGoals));
    localStorage.setItem('gomycodeModules', JSON.stringify(data.gomycodeModules));
    localStorage.setItem('books', JSON.stringify(data.books));
    localStorage.setItem('projectTasks', JSON.stringify(data.projectTasks));
    localStorage.setItem('habits', JSON.stringify(data.habits));
    
    // Restore settings
    localStorage.setItem('enableTransitionAlarm', JSON.stringify(data.settings.enableTransitionAlarm));
    localStorage.setItem('enableBlockStartAlarm', JSON.stringify(data.settings.enableBlockStartAlarm));
    localStorage.setItem('alarmVolume', JSON.stringify(data.settings.alarmVolume));
    localStorage.setItem('transitionAlarmMinutes', data.settings.transitionAlarmMinutes.toString());
    localStorage.setItem('ngnToUsdRate', JSON.stringify(data.settings.ngnToUsdRate));
    
    console.log('✅ Data restored successfully from backup');
    return true;
  } catch (error) {
    console.error('❌ Failed to restore data from backup:', error);
    return false;
  }
};

// Export data as downloadable JSON file
export const exportDataAsFile = (): void => {
  try {
    const backupData = getAllStorageData();
    const dataStr = JSON.stringify(backupData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pwst-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
    console.log('✅ Data exported successfully');
  } catch (error) {
    console.error('❌ Failed to export data:', error);
    alert('Failed to export data. Please try again.');
  }
};

// Import data from uploaded JSON file
export const importDataFromFile = (file: File): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const result = event.target?.result as string;
        const backupData: BackupData = JSON.parse(result);
        
        // Validate backup data structure
        if (!backupData.data || !backupData.timestamp) {
          throw new Error('Invalid backup file format');
        }
        
        const success = restoreAllStorageData(backupData);
        if (success) {
          alert('Data imported successfully! Please refresh the page to see changes.');
          resolve(true);
        } else {
          reject(new Error('Failed to restore data'));
        }
      } catch (error) {
        console.error('❌ Failed to import data:', error);
        alert('Invalid backup file. Please select a valid PWST backup file.');
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
};

// Auto-backup to IndexedDB for additional safety
export const createAutoBackup = async (): Promise<void> => {
  try {
    if (!('indexedDB' in window)) {
      console.warn('IndexedDB not supported, skipping auto-backup');
      return;
    }
    
    const backupData = getAllStorageData();
    
    // Store in IndexedDB
    const request = indexedDB.open('PWSTBackup', 1);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('backups')) {
        db.createObjectStore('backups', { keyPath: 'timestamp' });
      }
    };
    
    request.onsuccess = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      const transaction = db.transaction(['backups'], 'readwrite');
      const store = transaction.objectStore('backups');
      
      store.add(backupData);
      
      // Keep only last 10 backups
      const getAllRequest = store.getAll();
      getAllRequest.onsuccess = () => {
        const allBackups = getAllRequest.result;
        if (allBackups.length > 10) {
          // Sort by timestamp and remove oldest
          allBackups.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
          const toDelete = allBackups.slice(0, allBackups.length - 10);
          
          toDelete.forEach(backup => {
            store.delete(backup.timestamp);
          });
        }
      };
      
      console.log('✅ Auto-backup created successfully');
    };
    
    request.onerror = () => {
      console.error('❌ Failed to create auto-backup');
    };
  } catch (error) {
    console.error('❌ Auto-backup failed:', error);
  }
};

// Restore from latest auto-backup
export const restoreFromAutoBackup = async (): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    try {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB not supported'));
        return;
      }
      
      const request = indexedDB.open('PWSTBackup', 1);
      
      request.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        const transaction = db.transaction(['backups'], 'readonly');
        const store = transaction.objectStore('backups');
        
        const getAllRequest = store.getAll();
        getAllRequest.onsuccess = () => {
          const allBackups = getAllRequest.result;
          
          if (allBackups.length === 0) {
            reject(new Error('No auto-backups found'));
            return;
          }
          
          // Get latest backup
          allBackups.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          const latestBackup = allBackups[0];
          
          const success = restoreAllStorageData(latestBackup);
          if (success) {
            alert('Data restored from auto-backup! Please refresh the page.');
            resolve(true);
          } else {
            reject(new Error('Failed to restore from auto-backup'));
          }
        };
        
        getAllRequest.onerror = () => {
          reject(new Error('Failed to retrieve auto-backups'));
        };
      };
      
      request.onerror = () => {
        reject(new Error('Failed to open backup database'));
      };
    } catch (error) {
      reject(error);
    }
  });
};

// Initialize auto-backup system
export const initializeBackupSystem = (): void => {
  // Create auto-backup every 30 minutes
  setInterval(createAutoBackup, 30 * 60 * 1000);
  
  // Create initial backup
  setTimeout(createAutoBackup, 5000); // Wait 5 seconds after app load
  
  // Listen for page visibility changes to backup when user leaves
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      createAutoBackup();
    }
  });
  
  // Backup before page unload
  window.addEventListener('beforeunload', () => {
    createAutoBackup();
  });
  
  console.log('🔄 Backup system initialized');
};