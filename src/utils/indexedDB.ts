/**
 * High-performance Native IndexedDB Storage Layer for 10A5 Classroom OS
 * Designed for Low-End devices: Zero external library overhead, transactional batching,
 * resilient offline caching for Students, Assignments, Attendance, and Sync Queues.
 */

import {
  Student,
  ClassItem,
  Teacher,
  Assignment,
  AttendanceRecord,
  DisciplineRecord,
  DutyTask,
  Announcement,
  ActivityPhoto,
  OfflineSyncAction
} from '../types';

const DB_NAME = 'ClassroomOS_IndexedDB';
const DB_VERSION = 2;

export const DB_STORES = {
  CLASSES: 'classes',
  TEACHERS: 'teachers',
  STUDENTS: 'students',
  ASSIGNMENTS: 'assignments',
  ATTENDANCE: 'attendance',
  DISCIPLINE: 'discipline',
  DUTY: 'duty',
  ANNOUNCEMENTS: 'announcements',
  ACTIVITIES: 'activities',
  SYNC_QUEUE: 'sync_queue',
  META: 'meta'
} as const;

export type DBStoreName = typeof DB_STORES[keyof typeof DB_STORES];

let dbInstance: IDBDatabase | null = null;
let isIndexedDBSupported = typeof window !== 'undefined' && 'indexedDB' in window;

/**
 * Initialize and open IndexedDB instance with required Object Stores & Indexes
 */
export async function getDB(): Promise<IDBDatabase | null> {
  if (!isIndexedDBSupported) {
    console.warn('[IndexedDB] IndexedDB is not supported or accessible in this environment.');
    return null;
  }

  if (dbInstance) {
    return dbInstance;
  }

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Classes store
        if (!db.objectStoreNames.contains(DB_STORES.CLASSES)) {
          const store = db.createObjectStore(DB_STORES.CLASSES, { keyPath: 'id' });
          store.createIndex('name', 'name', { unique: false });
          store.createIndex('academicYear', 'academicYear', { unique: false });
        }

        // Teachers store
        if (!db.objectStoreNames.contains(DB_STORES.TEACHERS)) {
          const store = db.createObjectStore(DB_STORES.TEACHERS, { keyPath: 'id' });
          store.createIndex('name', 'name', { unique: false });
          store.createIndex('subject', 'subject', { unique: false });
          store.createIndex('homeroomClassId', 'homeroomClassId', { unique: false });
        }

        // Students store
        if (!db.objectStoreNames.contains(DB_STORES.STUDENTS)) {
          const store = db.createObjectStore(DB_STORES.STUDENTS, { keyPath: 'id' });
          store.createIndex('groupId', 'groupId', { unique: false });
          store.createIndex('studentCode', 'studentCode', { unique: false });
          store.createIndex('roleTitle', 'roleTitle', { unique: false });
        }

        // Assignments store
        if (!db.objectStoreNames.contains(DB_STORES.ASSIGNMENTS)) {
          const store = db.createObjectStore(DB_STORES.ASSIGNMENTS, { keyPath: 'id' });
          store.createIndex('subject', 'subject', { unique: false });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('dueDate', 'dueDate', { unique: false });
        }

        // Attendance store
        if (!db.objectStoreNames.contains(DB_STORES.ATTENDANCE)) {
          const store = db.createObjectStore(DB_STORES.ATTENDANCE, { keyPath: 'id' });
          store.createIndex('studentId', 'studentId', { unique: false });
          store.createIndex('date', 'date', { unique: false });
          store.createIndex('status', 'status', { unique: false });
        }

        // Discipline store
        if (!db.objectStoreNames.contains(DB_STORES.DISCIPLINE)) {
          const store = db.createObjectStore(DB_STORES.DISCIPLINE, { keyPath: 'id' });
          store.createIndex('studentId', 'studentId', { unique: false });
          store.createIndex('type', 'type', { unique: false });
          store.createIndex('date', 'date', { unique: false });
        }

        // Duty store
        if (!db.objectStoreNames.contains(DB_STORES.DUTY)) {
          db.createObjectStore(DB_STORES.DUTY, { keyPath: 'id' });
        }

        // Announcements store
        if (!db.objectStoreNames.contains(DB_STORES.ANNOUNCEMENTS)) {
          const store = db.createObjectStore(DB_STORES.ANNOUNCEMENTS, { keyPath: 'id' });
          store.createIndex('type', 'type', { unique: false });
          store.createIndex('pinned', 'pinned', { unique: false });
        }

        // Activities store
        if (!db.objectStoreNames.contains(DB_STORES.ACTIVITIES)) {
          const store = db.createObjectStore(DB_STORES.ACTIVITIES, { keyPath: 'id' });
          store.createIndex('category', 'category', { unique: false });
        }

        // Offline Sync Queue store
        if (!db.objectStoreNames.contains(DB_STORES.SYNC_QUEUE)) {
          const store = db.createObjectStore(DB_STORES.SYNC_QUEUE, { keyPath: 'id' });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // Meta key-value store
        if (!db.objectStoreNames.contains(DB_STORES.META)) {
          db.createObjectStore(DB_STORES.META, { keyPath: 'key' });
        }
      };

      request.onsuccess = (event: Event) => {
        dbInstance = (event.target as IDBOpenDBRequest).result;
        resolve(dbInstance);
      };

      request.onerror = (err) => {
        console.error('[IndexedDB] Error opening database:', err);
        resolve(null);
      };
    } catch (e) {
      console.warn('[IndexedDB] Exception during open:', e);
      resolve(null);
    }
  });
}

/**
 * Fetch all items from an object store
 */
export async function idbGetAll<T>(storeName: DBStoreName): Promise<T[]> {
  const db = await getDB();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();

      req.onsuccess = () => {
        resolve((req.result as T[]) || []);
      };

      req.onerror = () => {
        console.warn(`[IndexedDB] Failed to getAll from ${storeName}`);
        resolve([]);
      };
    } catch (e) {
      console.warn(`[IndexedDB] Exception during getAll from ${storeName}:`, e);
      resolve([]);
    }
  });
}

/**
 * Put a single item into a store
 */
export async function idbPut<T>(storeName: DBStoreName, item: T): Promise<boolean> {
  const db = await getDB();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(item);

      req.onsuccess = () => resolve(true);
      req.onerror = () => {
        console.warn(`[IndexedDB] Failed to put item into ${storeName}`);
        resolve(false);
      };
    } catch (e) {
      console.warn(`[IndexedDB] Exception during put into ${storeName}:`, e);
      resolve(false);
    }
  });
}

/**
 * Transactional Batch Put (Highly optimized for low-end device CPU & disk I/O)
 */
export async function idbPutBatch<T>(storeName: DBStoreName, items: T[], clearFirst = false): Promise<boolean> {
  const db = await getDB();
  if (!db || items.length === 0) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);

      if (clearFirst) {
        store.clear();
      }

      for (let i = 0; i < items.length; i++) {
        store.put(items[i]);
      }

      tx.oncomplete = () => resolve(true);
      tx.onerror = () => {
        console.warn(`[IndexedDB] Batch put failed on ${storeName}`);
        resolve(false);
      };
      tx.onabort = () => resolve(false);
    } catch (e) {
      console.warn(`[IndexedDB] Exception during batch put on ${storeName}:`, e);
      resolve(false);
    }
  });
}

/**
 * Delete a single item by key
 */
export async function idbDelete(storeName: DBStoreName, key: string | number): Promise<boolean> {
  const db = await getDB();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.delete(key);

      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

/**
 * Clear all items from a store
 */
export async function idbClear(storeName: DBStoreName): Promise<boolean> {
  const db = await getDB();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.clear();

      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

/**
 * Key-Value Meta storage (e.g., lastSyncedAt, appVersion)
 */
export async function idbSetMeta(key: string, value: any): Promise<boolean> {
  return idbPut(DB_STORES.META, { key, value, updatedAt: Date.now() });
}

export async function idbGetMeta<T>(key: string, defaultValue: T): Promise<T> {
  const db = await getDB();
  if (!db) return defaultValue;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(DB_STORES.META, 'readonly');
      const store = tx.objectStore(DB_STORES.META);
      const req = store.get(key);

      req.onsuccess = () => {
        if (req.result && req.result.value !== undefined) {
          resolve(req.result.value as T);
        } else {
          resolve(defaultValue);
        }
      };
      req.onerror = () => resolve(defaultValue);
    } catch {
      resolve(defaultValue);
    }
  });
}

// -------------------------------------------------------------
// Typed Domain Cache Helpers for Classes, Teachers, Students, & Sync
// -------------------------------------------------------------

export async function cacheClassesLocally(classes: ClassItem[]): Promise<boolean> {
  const ok = await idbPutBatch(DB_STORES.CLASSES, classes, true);
  if (ok) await idbSetMeta('last_classes_sync', Date.now());
  return ok;
}

export async function getCachedClasses(): Promise<ClassItem[]> {
  return idbGetAll<ClassItem>(DB_STORES.CLASSES);
}

export async function cacheTeachersLocally(teachers: Teacher[]): Promise<boolean> {
  const ok = await idbPutBatch(DB_STORES.TEACHERS, teachers, true);
  if (ok) await idbSetMeta('last_teachers_sync', Date.now());
  return ok;
}

export async function getCachedTeachers(): Promise<Teacher[]> {
  return idbGetAll<Teacher>(DB_STORES.TEACHERS);
}

export async function cacheStudentsLocally(students: Student[]): Promise<boolean> {
  const ok = await idbPutBatch(DB_STORES.STUDENTS, students, true);
  if (ok) await idbSetMeta('last_students_sync', Date.now());
  return ok;
}

export async function getCachedStudents(): Promise<Student[]> {
  return idbGetAll<Student>(DB_STORES.STUDENTS);
}

export async function cacheAssignmentsLocally(assignments: Assignment[]): Promise<boolean> {
  const ok = await idbPutBatch(DB_STORES.ASSIGNMENTS, assignments, true);
  if (ok) await idbSetMeta('last_assignments_sync', Date.now());
  return ok;
}

export async function getCachedAssignments(): Promise<Assignment[]> {
  return idbGetAll<Assignment>(DB_STORES.ASSIGNMENTS);
}

export async function cacheAttendanceLocally(attendance: AttendanceRecord[]): Promise<boolean> {
  return idbPutBatch(DB_STORES.ATTENDANCE, attendance, false);
}

export async function getCachedAttendance(): Promise<AttendanceRecord[]> {
  return idbGetAll<AttendanceRecord>(DB_STORES.ATTENDANCE);
}

export async function cacheDisciplineLocally(discipline: DisciplineRecord[]): Promise<boolean> {
  return idbPutBatch(DB_STORES.DISCIPLINE, discipline, true);
}

export async function getCachedDiscipline(): Promise<DisciplineRecord[]> {
  return idbGetAll<DisciplineRecord>(DB_STORES.DISCIPLINE);
}

export async function cacheDutyLocally(duty: DutyTask): Promise<boolean> {
  return idbPut(DB_STORES.DUTY, { ...duty, id: duty.id || 'duty-today' });
}

export async function getCachedDuty(): Promise<DutyTask | null> {
  const list = await idbGetAll<DutyTask>(DB_STORES.DUTY);
  return list.length > 0 ? list[0] : null;
}

export async function cacheAnnouncementsLocally(announcements: Announcement[]): Promise<boolean> {
  return idbPutBatch(DB_STORES.ANNOUNCEMENTS, announcements, true);
}

export async function getCachedAnnouncements(): Promise<Announcement[]> {
  return idbGetAll<Announcement>(DB_STORES.ANNOUNCEMENTS);
}

export async function cacheActivitiesLocally(activities: ActivityPhoto[]): Promise<boolean> {
  return idbPutBatch(DB_STORES.ACTIVITIES, activities, true);
}

export async function getCachedActivities(): Promise<ActivityPhoto[]> {
  return idbGetAll<ActivityPhoto>(DB_STORES.ACTIVITIES);
}

export async function cacheSyncQueueLocally(queue: OfflineSyncAction[]): Promise<boolean> {
  return idbPutBatch(DB_STORES.SYNC_QUEUE, queue, true);
}

export async function getCachedSyncQueue(): Promise<OfflineSyncAction[]> {
  return idbGetAll<OfflineSyncAction>(DB_STORES.SYNC_QUEUE);
}

/**
 * Storage metrics inspection for developer/user settings
 */
export async function getIndexedDBMetrics() {
  const [students, assignments, attendance, discipline, announcements, activities, syncQueue, lastSync] = await Promise.all([
    getCachedStudents(),
    getCachedAssignments(),
    getCachedAttendance(),
    getCachedDiscipline(),
    getCachedAnnouncements(),
    getCachedActivities(),
    getCachedSyncQueue(),
    idbGetMeta<number | null>('last_students_sync', null)
  ]);

  return {
    isSupported: isIndexedDBSupported,
    studentsCount: students.length,
    assignmentsCount: assignments.length,
    attendanceCount: attendance.length,
    disciplineCount: discipline.length,
    announcementsCount: announcements.length,
    activitiesCount: activities.length,
    pendingSyncCount: syncQueue.length,
    lastSyncTimestamp: lastSync
  };
}
