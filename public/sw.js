// Service Worker for PWST App - Ultimate Offline Experience
const CACHE_NAME = 'pwst-app-v1.0.0';
const STATIC_CACHE = 'pwst-static-v1.0.0';
const DYNAMIC_CACHE = 'pwst-dynamic-v1.0.0';

// Files to cache for offline functionality
const STATIC_FILES = [
  '/',
  '/index.html',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  '/favicon.ico',
  // Add other static assets
];

// Install event - cache static files
self.addEventListener('install', (event) => {
  console.log('🚀 Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => {
        console.log('📦 Service Worker: Caching static files');
        return cache.addAll(STATIC_FILES);
      })
      .then(() => {
        console.log('✅ Service Worker: Static files cached successfully');
        return self.skipWaiting(); // Activate immediately
      })
      .catch((error) => {
        console.error('❌ Service Worker: Failed to cache static files', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('🔄 Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('🗑️ Service Worker: Deleting old cache', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('✅ Service Worker: Activated successfully');
        return self.clients.claim(); // Take control immediately
      })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Skip chrome-extension and other non-http requests
  if (!event.request.url.startsWith('http')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        // Return cached version if available
        if (cachedResponse) {
          console.log('📋 Service Worker: Serving from cache', event.request.url);
          return cachedResponse;
        }

        // Otherwise fetch from network
        return fetch(event.request)
          .then((networkResponse) => {
            // Don't cache if not a valid response
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }

            // Clone the response
            const responseToCache = networkResponse.clone();

            // Cache dynamic content
            caches.open(DYNAMIC_CACHE)
              .then((cache) => {
                console.log('💾 Service Worker: Caching dynamic content', event.request.url);
                cache.put(event.request, responseToCache);
              });

            return networkResponse;
          })
          .catch((error) => {
            console.log('🌐 Service Worker: Network failed, serving offline fallback', error);
            
            // Return offline fallback for HTML requests
            if (event.request.headers.get('accept').includes('text/html')) {
              return caches.match('/index.html');
            }
            
            // For other requests, return a generic offline response
            return new Response('Offline - Content not available', {
              status: 503,
              statusText: 'Service Unavailable',
              headers: new Headers({
                'Content-Type': 'text/plain'
              })
            });
          });
      })
  );
});

// Background sync for data persistence
self.addEventListener('sync', (event) => {
  console.log('🔄 Service Worker: Background sync triggered', event.tag);
  
  if (event.tag === 'background-sync-data') {
    event.waitUntil(syncData());
  }
  
  if (event.tag === 'reminder-check') {
    event.waitUntil(checkReminders());
  }
});

// Sync data function
async function syncData() {
  try {
    console.log('📊 Service Worker: Syncing data...');
    
    // Get data from IndexedDB or localStorage
    const data = await getAllStoredData();
    
    // Here you could sync with a server if needed
    // For now, we'll just ensure data integrity
    
    console.log('✅ Service Worker: Data sync completed');
    return Promise.resolve();
  } catch (error) {
    console.error('❌ Service Worker: Data sync failed', error);
    return Promise.reject(error);
  }
}

// Check reminders function
async function checkReminders() {
  try {
    console.log('⏰ Service Worker: Checking reminders...');
    
    // This would check for due reminders and trigger notifications
    // Implementation depends on your reminder storage system
    
    const now = new Date();
    const reminders = await getStoredReminders();
    
    reminders.forEach(reminder => {
      if (shouldTriggerReminder(reminder, now)) {
        triggerReminderNotification(reminder);
      }
    });
    
    console.log('✅ Service Worker: Reminder check completed');
    return Promise.resolve();
  } catch (error) {
    console.error('❌ Service Worker: Reminder check failed', error);
    return Promise.reject(error);
  }
}

// Helper functions
async function getAllStoredData() {
  // This would get all data from your storage system
  return {};
}

async function getStoredReminders() {
  // This would get reminders from localStorage or IndexedDB
  try {
    const reminders = localStorage.getItem('reminders');
    return reminders ? JSON.parse(reminders) : [];
  } catch (error) {
    console.error('Failed to get stored reminders', error);
    return [];
  }
}

function shouldTriggerReminder(reminder, now) {
  if (!reminder.isActive) return false;
  
  const reminderTime = new Date(`${reminder.date}T${reminder.time}`);
  const timeDiff = Math.abs(now.getTime() - reminderTime.getTime());
  
  // Trigger if within 1 minute of reminder time
  return timeDiff <= 60000;
}

function triggerReminderNotification(reminder) {
  console.log('🔔 Service Worker: Triggering reminder notification', reminder.title);
  
  // Show notification
  self.registration.showNotification(`⏰ Reminder: ${reminder.title}`, {
    body: reminder.description || 'Time for your scheduled reminder!',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    vibrate: [200, 100, 200, 100, 200],
    requireInteraction: true,
    actions: [
      {
        action: 'dismiss',
        title: 'Dismiss'
      },
      {
        action: 'snooze',
        title: 'Snooze 5min'
      }
    ],
    data: {
      reminderId: reminder.id,
      timestamp: Date.now()
    }
  });
  
  // Send message to main app to trigger alarm
  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage({
        type: 'REMINDER_ALARM',
        reminder: reminder
      });
    });
  });
}

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Service Worker: Notification clicked', event.action);
  
  event.notification.close();
  
  if (event.action === 'dismiss') {
    // Just close the notification
    return;
  }
  
  if (event.action === 'snooze') {
    // Reschedule for 5 minutes later
    const reminder = event.notification.data;
    setTimeout(() => {
      triggerReminderNotification(reminder);
    }, 5 * 60 * 1000); // 5 minutes
    return;
  }
  
  // Default action - open the app
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(clientList => {
      // If app is already open, focus it
      for (let client of clientList) {
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      
      // Otherwise open new window
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});

// Handle messages from main app
self.addEventListener('message', (event) => {
  console.log('📨 Service Worker: Received message', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CACHE_DATA') {
    // Cache important data
    caches.open(DYNAMIC_CACHE).then(cache => {
      cache.put('/data-backup', new Response(JSON.stringify(event.data.data)));
    });
  }
});

console.log('🎉 Service Worker: Loaded successfully!');