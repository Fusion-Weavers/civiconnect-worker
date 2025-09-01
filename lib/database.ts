import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SQLite from "expo-sqlite";
import { Comment, Notification, Report, User } from "../types";

// --- CONSTANTS ---
const CURRENT_SCHEMA_VERSION = 1;

const STORAGE_KEYS = {
  SCHEMA_VERSION: "DB_SCHEMA_VERSION",
  USER_PREFERENCES: "USER_PREFERENCES",
  APP_SETTINGS: "APP_SETTINGS",
};

const DATABASE_NAME = "civic_app.db";

// --- DATABASE INSTANCE ---
let database: SQLite.SQLiteDatabase | null = null;

// --- SCHEMA AND INDEXES ---
const SCHEMA = {
  USERS: `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      phone TEXT UNIQUE,
      name TEXT NOT NULL,
      avatar TEXT,
      location_latitude REAL,
      location_longitude REAL,
      location_address TEXT,
      preferences_notifications INTEGER DEFAULT 1,
      preferences_location_sharing INTEGER DEFAULT 1,
      preferences_anonymous_reporting INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `,
  REPORTS: `
    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category_main TEXT NOT NULL,
      category_sub TEXT NOT NULL,
      priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'emergency')),
      status TEXT NOT NULL CHECK (status IN ('submitted', 'under_review', 'assigned', 'in_progress', 'resolved')),
      location_latitude REAL NOT NULL,
      location_longitude REAL NOT NULL,
      location_address TEXT NOT NULL,
      location_is_anonymized INTEGER DEFAULT 0,
      images TEXT,
      voice_note TEXT,
      assigned_department TEXT,
      support_count INTEGER DEFAULT 0,
      is_synced INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      resolved_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
    )
  `,
  COMMENTS: `
    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      report_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      content TEXT NOT NULL,
      is_official INTEGER DEFAULT 0,
      is_synced INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (report_id) REFERENCES reports (id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `,
  NOTIFICATIONS: `
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('status_update', 'nearby_issue', 'resolution', 'message')),
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      data TEXT,
      read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `,
  SYNC_QUEUE: `
    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      operation TEXT NOT NULL CHECK (operation IN ('CREATE', 'UPDATE', 'DELETE')),
      table_name TEXT NOT NULL,
      record_id TEXT NOT NULL,
      data TEXT,
      retry_count INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `,
  CACHED_DATA: `
    CREATE TABLE IF NOT EXISTS cached_data (
      key TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      expires_at TEXT,
      created_at TEXT NOT NULL
    )
  `,
};

const INDEXES = [
  "CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports (user_id)",
  "CREATE INDEX IF NOT EXISTS idx_reports_status ON reports (status)",
  "CREATE INDEX IF NOT EXISTS idx_reports_location ON reports (location_latitude, location_longitude)",
  "CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports (created_at)",
  "CREATE INDEX IF NOT EXISTS idx_comments_report_id ON comments (report_id)",
  "CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id)",
  "CREATE INDEX IF NOT EXISTS idx_sync_queue_table_record ON sync_queue (table_name, record_id)",
];

// --- DATABASE INITIALIZATION AND MIGRATION ---

export const initDatabase = async (): Promise<void> => {
  try {
    console.log("Initializing SQLite database...");
    database = await SQLite.openDatabaseAsync(DATABASE_NAME);
    console.log("Database connection established");
    await runMigrations();
    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
};

const runMigrations = async (): Promise<void> => {
  if (!database) throw new Error("Database not initialized");
  try {
    const currentVersion = await getSchemaVersion();
    console.log(`Current schema version: ${currentVersion}`);
    if (currentVersion < CURRENT_SCHEMA_VERSION) {
      console.log(
        `Migrating from version ${currentVersion} to ${CURRENT_SCHEMA_VERSION}`
      );
      for (
        let version = currentVersion + 1;
        version <= CURRENT_SCHEMA_VERSION;
        version++
      ) {
        await runMigration(version);
      }
      await setSchemaVersion(CURRENT_SCHEMA_VERSION);
      console.log("Database migration completed");
    }
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
};

const runMigration = async (version: number): Promise<void> => {
  if (!database) throw new Error("Database not initialized");
  console.log(`Running migration for version ${version}`);
  switch (version) {
    case 1:
      await createTables();
      await createIndexes();
      break;
    default:
      console.log(`No migration needed for version ${version}`);
  }
};

const createTables = async (): Promise<void> => {
  if (!database) throw new Error("Database not initialized");
  try {
    const sqlStatements = Object.values(SCHEMA).join(";");
    await database.execAsync(sqlStatements);
    console.log("All tables created successfully");
  } catch (error) {
    console.error("Error creating tables:", error);
    throw error;
  }
};

const createIndexes = async (): Promise<void> => {
  if (!database) throw new Error("Database not initialized");
  try {
    const sqlStatements = INDEXES.join(";");
    await database.execAsync(sqlStatements);
    console.log("All indexes created successfully");
  } catch (error) {
    console.error("Error creating indexes:", error);
    throw error;
  }
};

const getSchemaVersion = async (): Promise<number> => {
  try {
    const version = await AsyncStorage.getItem(STORAGE_KEYS.SCHEMA_VERSION);
    return version ? parseInt(version, 10) : 0;
  } catch (error) {
    console.error("Error getting schema version:", error);
    return 0;
  }
};

const setSchemaVersion = async (version: number): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SCHEMA_VERSION, version.toString());
  } catch (error) {
    console.error("Error setting schema version:", error);
    throw error;
  }
};

// --- UTILITY FUNCTIONS ---

const executeQuery = async <T = any>(
  sql: string,
  params: any[] = []
): Promise<T[]> => {
  if (!database) throw new Error("Database not initialized");
  try {
    if (sql.trim().toUpperCase().startsWith("SELECT")) {
      return await database.getAllAsync<T>(sql, params);
    } else {
      await database.runAsync(sql, params);
      return [];
    }
  } catch (error) {
    console.error("SQL execution error:", error, "SQL:", sql, "Params:", params);
    throw error;
  }
};

const dateToString = (date: Date): string => date.toISOString();
const stringToDate = (dateString: string): Date => new Date(dateString);

// --- DATABASE OPERATIONS (USERS) ---

export const userDB = {
  insert: async (user: User): Promise<void> => {
    const sql = `
      INSERT INTO users (
        id, email, phone, name, avatar, location_latitude, location_longitude, location_address,
        preferences_notifications, preferences_location_sharing, preferences_anonymous_reporting,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      user.id,
      user.email || null,
      user.phone || null,
      user.name,
      user.avatar || null,
      user.location?.latitude || null,
      user.location?.longitude || null,
      user.location?.address || null,
      user.preferences.notifications ? 1 : 0,
      user.preferences.locationSharing ? 1 : 0,
      user.preferences.anonymousReporting ? 1 : 0,
      dateToString(user.createdAt),
      dateToString(user.updatedAt),
    ];
    await executeQuery(sql, params);
  },

  getById: async (userId: string): Promise<User | null> => {
    const sql = "SELECT * FROM users WHERE id = ?";
    const result = await executeQuery<any>(sql, [userId]);
    if (result.length === 0) return null;
    const row = result[0];
    return {
      id: row.id,
      email: row.email,
      phone: row.phone,
      name: row.name,
      avatar: row.avatar,
      location: row.location_latitude
        ? {
            latitude: row.location_latitude,
            longitude: row.location_longitude,
            address: row.location_address,
          }
        : undefined,
      preferences: {
        notifications: Boolean(row.preferences_notifications),
        locationSharing: Boolean(row.preferences_location_sharing),
        anonymousReporting: Boolean(row.preferences_anonymous_reporting),
      },
      createdAt: stringToDate(row.created_at),
      updatedAt: stringToDate(row.updated_at),
    };
  },

  getByEmail: async (email: string): Promise<User | null> => {
    const sql = "SELECT * FROM users WHERE email = ?";
    const result = await executeQuery<any>(sql, [email]);
    return result.length > 0 ? userDB.getById(result[0].id) : null;
  },

  getByPhone: async (phone: string): Promise<User | null> => {
    const sql = "SELECT * FROM users WHERE phone = ?";
    const result = await executeQuery<any>(sql, [phone]);
    return result.length > 0 ? userDB.getById(result[0].id) : null;
  },

  update: async (userId: string, updates: Partial<User>): Promise<void> => {
    const fields: string[] = [];
    const params: any[] = [];
    if (updates.email !== undefined) { fields.push("email = ?"); params.push(updates.email); }
    if (updates.phone !== undefined) { fields.push("phone = ?"); params.push(updates.phone); }
    if (updates.name !== undefined) { fields.push("name = ?"); params.push(updates.name); }
    if (updates.avatar !== undefined) { fields.push("avatar = ?"); params.push(updates.avatar); }
    if (updates.location !== undefined) {
      fields.push("location_latitude = ?", "location_longitude = ?", "location_address = ?");
      params.push(
        updates.location?.latitude || null,
        updates.location?.longitude || null,
        updates.location?.address || null
      );
    }
    if (updates.preferences !== undefined) {
      fields.push(
        "preferences_notifications = ?",
        "preferences_location_sharing = ?",
        "preferences_anonymous_reporting = ?"
      );
      params.push(
        updates.preferences.notifications ? 1 : 0,
        updates.preferences.locationSharing ? 1 : 0,
        updates.preferences.anonymousReporting ? 1 : 0
      );
    }
    fields.push("updated_at = ?");
    params.push(dateToString(new Date()));
    params.push(userId);
    const sql = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;
    await executeQuery(sql, params);
  },

  delete: async (userId: string): Promise<void> => {
    const sql = "DELETE FROM users WHERE id = ?";
    await executeQuery(sql, [userId]);
  },
};

// --- DATABASE OPERATIONS (REPORTS) ---

const rowToReport = (row: any): Report => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  description: row.description,
  category: { main: row.category_main, sub: row.category_sub },
  priority: row.priority,
  status: row.status,
  location: {
    latitude: row.location_latitude,
    longitude: row.location_longitude,
    address: row.location_address,
    isAnonymized: Boolean(row.location_is_anonymized),
  },
  images: JSON.parse(row.images || "[]"),
  voiceNote: row.voice_note,
  assignedDepartment: row.assigned_department,
  supportCount: row.support_count,
  createdAt: stringToDate(row.created_at),
  updatedAt: stringToDate(row.updated_at),
  resolvedAt: row.resolved_at ? stringToDate(row.resolved_at) : undefined,
});

export const reportDB = {
  insert: async (report: Report): Promise<void> => {
    const sql = `
      INSERT INTO reports (
        id, user_id, title, description, category_main, category_sub, priority, status,
        location_latitude, location_longitude, location_address, location_is_anonymized,
        images, voice_note, assigned_department, support_count, is_synced,
        created_at, updated_at, resolved_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      report.id,
      report.userId || null,
      report.title,
      report.description,
      report.category.main,
      report.category.sub,
      report.priority,
      report.status,
      report.location.latitude,
      report.location.longitude,
      report.location.address,
      report.location.isAnonymized ? 1 : 0,
      JSON.stringify(report.images),
      report.voiceNote || null,
      report.assignedDepartment || null,
      report.supportCount,
      0,
      dateToString(report.createdAt),
      dateToString(report.updatedAt),
      report.resolvedAt ? dateToString(report.resolvedAt) : null,
    ];
    await executeQuery(sql, params);
    await syncQueue.add("CREATE", "reports", report.id, report);
  },

  getByUserId: async (userId: string): Promise<Report[]> => {
    const sql = "SELECT * FROM reports WHERE user_id = ? ORDER BY created_at DESC";
    const result = await executeQuery<any>(sql, [userId]);
    return result.map(rowToReport);
  },

  getById: async (reportId: string): Promise<Report | null> => {
    const sql = "SELECT * FROM reports WHERE id = ?";
    const result = await executeQuery<any>(sql, [reportId]);
    return result.length > 0 ? rowToReport(result[0]) : null;
  },

  update: async (reportId: string, updates: Partial<Report>): Promise<void> => {
    const fields: string[] = [];
    const params: any[] = [];
    if (updates.title !== undefined) { fields.push("title = ?"); params.push(updates.title); }
    if (updates.description !== undefined) { fields.push("description = ?"); params.push(updates.description); }
    if (updates.category !== undefined) {
      fields.push("category_main = ?", "category_sub = ?");
      params.push(updates.category.main, updates.category.sub);
    }
    if (updates.priority !== undefined) { fields.push("priority = ?"); params.push(updates.priority); }
    if (updates.status !== undefined) { fields.push("status = ?"); params.push(updates.status); }
    if (updates.location !== undefined) {
      fields.push(
        "location_latitude = ?",
        "location_longitude = ?",
        "location_address = ?",
        "location_is_anonymized = ?"
      );
      params.push(
        updates.location.latitude,
        updates.location.longitude,
        updates.location.address,
        updates.location.isAnonymized ? 1 : 0
      );
    }
    if (updates.images !== undefined) { fields.push("images = ?"); params.push(JSON.stringify(updates.images)); }
    if (updates.voiceNote !== undefined) { fields.push("voice_note = ?"); params.push(updates.voiceNote); }
    if (updates.assignedDepartment !== undefined) { fields.push("assigned_department = ?"); params.push(updates.assignedDepartment); }
    if (updates.supportCount !== undefined) { fields.push("support_count = ?"); params.push(updates.supportCount); }
    if (updates.resolvedAt !== undefined) { fields.push("resolved_at = ?"); params.push(updates.resolvedAt ? dateToString(updates.resolvedAt) : null); }
    fields.push("updated_at = ?");
    params.push(dateToString(new Date()));
    params.push(reportId);
    const sql = `UPDATE reports SET ${fields.join(", ")} WHERE id = ?`;
    await executeQuery(sql, params);
    await syncQueue.add("UPDATE", "reports", reportId, updates);
  },

  delete: async (reportId: string): Promise<void> => {
    const sql = "DELETE FROM reports WHERE id = ?";
    await executeQuery(sql, [reportId]);
    await syncQueue.add("DELETE", "reports", reportId);
  },
};

// --- DATABASE OPERATIONS (COMMENTS) ---

export const commentDB = {
  insert: async (comment: Comment): Promise<void> => {
    const sql = `
      INSERT INTO comments (id, report_id, user_id, content, is_official, is_synced, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      comment.id,
      comment.reportId,
      comment.userId,
      comment.content,
      comment.isOfficial ? 1 : 0,
      0,
      dateToString(comment.createdAt),
    ];
    await executeQuery(sql, params);
    await syncQueue.add("CREATE", "comments", comment.id, comment);
  },

  getByReportId: async (reportId: string): Promise<Comment[]> => {
    const sql = "SELECT * FROM comments WHERE report_id = ? ORDER BY created_at ASC";
    const result = await executeQuery<any>(sql, [reportId]);
    return result.map(row => ({
      id: row.id,
      reportId: row.report_id,
      userId: row.user_id,
      content: row.content,
      isOfficial: Boolean(row.is_official),
      createdAt: stringToDate(row.created_at),
    }));
  },

  delete: async (commentId: string): Promise<void> => {
    const sql = "DELETE FROM comments WHERE id = ?";
    await executeQuery(sql, [commentId]);
    await syncQueue.add("DELETE", "comments", commentId);
  },
};

// --- DATABASE OPERATIONS (NOTIFICATIONS) ---

export const notificationDB = {
  insert: async (notification: Notification): Promise<void> => {
    const sql = `
      INSERT INTO notifications (id, user_id, type, title, body, data, read, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      notification.id,
      notification.userId,
      notification.type,
      notification.title,
      notification.body,
      JSON.stringify(notification.data),
      notification.read ? 1 : 0,
      dateToString(notification.createdAt),
    ];
    await executeQuery(sql, params);
  },

  getUnreadCount: async (userId: string): Promise<number> => {
    const sql = "SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND read = 0";
    const result = await executeQuery<{ count: number }>(sql, [userId]);
    return result.length > 0 ? result[0].count : 0;
  },
};

// --- SYNC QUEUE OPERATIONS ---
export const syncQueue = {
  add: async (
    operation: "CREATE" | "UPDATE" | "DELETE",
    tableName: string,
    recordId: string,
    data?: any
  ): Promise<void> => {
    const sql = `
      INSERT INTO sync_queue (operation, table_name, record_id, data, retry_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const params = [
      operation,
      tableName,
      recordId,
      data ? JSON.stringify(data) : null,
      0,
      dateToString(new Date()),
    ];
    await executeQuery(sql, params);
  },
  // ...other syncQueue methods...
};

// --- CACHED DATA OPERATIONS ---
export const cachedDataDB = {
  set: async (
    key: string,
    data: any,
    expiresInMinutes?: number
  ): Promise<void> => {
    const expiresAt = expiresInMinutes
      ? new Date(Date.now() + expiresInMinutes * 60 * 1000)
      : null;
    const sql = `
      INSERT OR REPLACE INTO cached_data (key, data, expires_at, created_at)
      VALUES (?, ?, ?, ?)
    `;
    const params = [
      key,
      JSON.stringify(data),
      expiresAt ? dateToString(expiresAt) : null,
      dateToString(new Date()),
    ];
    await executeQuery(sql, params);
  },
  // ...other cachedDataDB methods...
};

// --- ASYNCSTORAGE PREFERENCES ---
export const preferencesDB = {
  setUserPreferences: async (
    userId: string,
    preferences: any
  ): Promise<void> => {
    const key = `${STORAGE_KEYS.USER_PREFERENCES}_${userId}`;
    await AsyncStorage.setItem(key, JSON.stringify(preferences));
  },
  // ...other preferencesDB methods...
};

// --- DATABASE MAINTENANCE ---
export const databaseUtils = {
  getStats: async (): Promise<object> => {
    const queries = {
      reports: "SELECT COUNT(*) as count FROM reports",
      users: "SELECT COUNT(*) as count FROM users",
      comments: "SELECT COUNT(*) as count FROM comments",
      notifications: "SELECT COUNT(*) as count FROM notifications",
      syncQueue: "SELECT COUNT(*) as count FROM sync_queue",
      cachedData: "SELECT COUNT(*) as count FROM cached_data",
    };
    const results = await Promise.all(
      Object.values(queries).map((sql) => executeQuery<{ count: number }>(sql))
    );
    const stats: { [key: string]: number } = {};
    Object.keys(queries).forEach((key, index) => {
      stats[key] = results[index][0]?.count ?? 0;
    });
    return stats;
  },

  vacuum: async (): Promise<void> => {
    if (!database) throw new Error("Database not initialized");
    try {
      await database.execAsync("VACUUM");
      console.log("Database vacuum completed");
    } catch (error) {
      console.error("Database vacuum failed:", error);
      throw error;
    }
  },
  // ...other utility functions...
};

// --- DATABASE MANAGEMENT ---

export const closeDatabase = async (): Promise<void> => {
  try {
    if (database) {
      await database.closeAsync();
      database = null;
      console.log("Database connection closed");
    }
  } catch (error) {
    console.error("Error closing database:", error);
    throw error;
  }
};

export const isDatabaseInitialized = (): boolean => {
  return database !== null;
};

export const getDatabaseInstance = (): SQLite.SQLiteDatabase | null => {
  return database;
};
