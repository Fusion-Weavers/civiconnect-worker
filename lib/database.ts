import AsyncStorage from "@react-native-async-storage/async-storage";
import SQLite from "react-native-sqlite-storage";
import { Comment, Notification, Report, User } from "../types";

// Enable debugging for SQLite (disabled to avoid setImmediate issues)
SQLite.DEBUG(false);
SQLite.enablePromise(true);

// Database configuration
const DATABASE_NAME = "civic_app.db";
const DATABASE_VERSION = "1.0";
const DATABASE_DISPLAY_NAME = "Civic Issue Reporting Database";
const DATABASE_SIZE = 200000;

// Current schema version for migrations
const CURRENT_SCHEMA_VERSION = 1;

// Storage keys for AsyncStorage (user preferences)
const STORAGE_KEYS = {
  USER_PREFERENCES: "@civic_app_user_preferences",
  APP_SETTINGS: "@civic_app_settings",
  SCHEMA_VERSION: "@civic_app_schema_version",
} as const;

// Database instance
let database: SQLite.SQLiteDatabase | null = null;

// Database schema definitions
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
      images TEXT, -- JSON array of image paths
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
      data TEXT, -- JSON data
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
      data TEXT, -- JSON data for the operation
      retry_count INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `,
  CACHED_DATA: `
    CREATE TABLE IF NOT EXISTS cached_data (
      key TEXT PRIMARY KEY,
      data TEXT NOT NULL, -- JSON data
      expires_at TEXT,
      created_at TEXT NOT NULL
    )
  `,
};

// Database indexes for performance
const INDEXES = [
  "CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports (user_id)",
  "CREATE INDEX IF NOT EXISTS idx_reports_status ON reports (status)",
  "CREATE INDEX IF NOT EXISTS idx_reports_location ON reports (location_latitude, location_longitude)",
  "CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports (created_at)",
  "CREATE INDEX IF NOT EXISTS idx_comments_report_id ON comments (report_id)",
  "CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id)",
  "CREATE INDEX IF NOT EXISTS idx_sync_queue_table_record ON sync_queue (table_name, record_id)",
];

// Initialize database with schema and migrations
export const initDatabase = async (): Promise<void> => {
  try {
    console.log("Initializing SQLite database...");

    // Open database connection
    database = await SQLite.openDatabase({
      name: DATABASE_NAME,
      location: "default",
    });

    console.log("Database connection established");

    // Check and run migrations
    await runMigrations();

    // Create tables
    await createTables();

    // Create indexes
    await createIndexes();

    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
};

// Run database migrations
const runMigrations = async (): Promise<void> => {
  try {
    const currentVersion = await getSchemaVersion();
    console.log(`Current schema version: ${currentVersion}`);

    if (currentVersion < CURRENT_SCHEMA_VERSION) {
      console.log(
        `Migrating from version ${currentVersion} to ${CURRENT_SCHEMA_VERSION}`
      );

      // Run migrations based on version
      for (
        let version = currentVersion + 1;
        version <= CURRENT_SCHEMA_VERSION;
        version++
      ) {
        await runMigration(version);
      }

      // Update schema version
      await setSchemaVersion(CURRENT_SCHEMA_VERSION);
      console.log("Database migration completed");
    }
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
};

// Get current schema version
const getSchemaVersion = async (): Promise<number> => {
  try {
    const version = await AsyncStorage.getItem(STORAGE_KEYS.SCHEMA_VERSION);
    return version ? parseInt(version, 10) : 0;
  } catch (error) {
    console.error("Error getting schema version:", error);
    return 0;
  }
};

// Set schema version
const setSchemaVersion = async (version: number): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SCHEMA_VERSION, version.toString());
  } catch (error) {
    console.error("Error setting schema version:", error);
    throw error;
  }
};

// Run specific migration
const runMigration = async (version: number): Promise<void> => {
  if (!database) throw new Error("Database not initialized");

  console.log(`Running migration for version ${version}`);

  switch (version) {
    case 1:
      // Initial schema - tables will be created in createTables()
      break;
    // Add future migrations here
    default:
      console.log(`No migration needed for version ${version}`);
  }
};

// Create all database tables
const createTables = async (): Promise<void> => {
  if (!database) throw new Error("Database not initialized");

  try {
    const tables = Object.values(SCHEMA);
    for (const tableSQL of tables) {
      await database.executeSql(tableSQL);
    }
    console.log("All tables created successfully");
  } catch (error) {
    console.error("Error creating tables:", error);
    throw error;
  }
};

// Create database indexes
const createIndexes = async (): Promise<void> => {
  if (!database) throw new Error("Database not initialized");

  try {
    for (const indexSQL of INDEXES) {
      await database.executeSql(indexSQL);
    }
    console.log("All indexes created successfully");
  } catch (error) {
    console.error("Error creating indexes:", error);
    throw error;
  }
};

// Utility functions for database operations
const executeQuery = async (
  sql: string,
  params: any[] = []
): Promise<SQLite.ResultSet> => {
  if (!database) throw new Error("Database not initialized");

  try {
    const [result] = await database.executeSql(sql, params);
    return result;
  } catch (error) {
    console.error(
      "SQL execution error:",
      error,
      "SQL:",
      sql,
      "Params:",
      params
    );
    throw error;
  }
};

const generateId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

const dateToString = (date: Date): string => {
  return date.toISOString();
};

const stringToDate = (dateString: string): Date => {
  return new Date(dateString);
};

// Database operations for Users
export const userDB = {
  // Insert a new user
  insert: async (user: User): Promise<void> => {
    const sql = `
      INSERT INTO users (
        id, email, phone, name, avatar,
        location_latitude, location_longitude, location_address,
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

  // Get user by ID
  getById: async (userId: string): Promise<User | null> => {
    const sql = "SELECT * FROM users WHERE id = ?";
    const result = await executeQuery(sql, [userId]);

    if (result.rows.length === 0) return null;

    const row = result.rows.item(0);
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

  // Get user by email
  getByEmail: async (email: string): Promise<User | null> => {
    const sql = "SELECT * FROM users WHERE email = ?";
    const result = await executeQuery(sql, [email]);

    if (result.rows.length === 0) return null;

    const row = result.rows.item(0);
    return userDB.getById(row.id);
  },

  // Get user by phone
  getByPhone: async (phone: string): Promise<User | null> => {
    const sql = "SELECT * FROM users WHERE phone = ?";
    const result = await executeQuery(sql, [phone]);

    if (result.rows.length === 0) return null;

    const row = result.rows.item(0);
    return userDB.getById(row.id);
  },

  // Update user
  update: async (userId: string, updates: Partial<User>): Promise<void> => {
    const fields: string[] = [];
    const params: any[] = [];

    if (updates.email !== undefined) {
      fields.push("email = ?");
      params.push(updates.email);
    }
    if (updates.phone !== undefined) {
      fields.push("phone = ?");
      params.push(updates.phone);
    }
    if (updates.name !== undefined) {
      fields.push("name = ?");
      params.push(updates.name);
    }
    if (updates.avatar !== undefined) {
      fields.push("avatar = ?");
      params.push(updates.avatar);
    }
    if (updates.location !== undefined) {
      fields.push(
        "location_latitude = ?",
        "location_longitude = ?",
        "location_address = ?"
      );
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

  // Delete user
  delete: async (userId: string): Promise<void> => {
    const sql = "DELETE FROM users WHERE id = ?";
    await executeQuery(sql, [userId]);
  },
};

// Database operations for Reports
export const reportDB = {
  // Insert a new report
  insert: async (report: Report): Promise<void> => {
    const sql = `
      INSERT INTO reports (
        id, user_id, title, description, category_main, category_sub,
        priority, status, location_latitude, location_longitude, location_address, location_is_anonymized,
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
      0, // is_synced - new reports are not synced
      dateToString(report.createdAt),
      dateToString(report.updatedAt),
      report.resolvedAt ? dateToString(report.resolvedAt) : null,
    ];

    await executeQuery(sql, params);

    // Add to sync queue
    await syncQueue.add("CREATE", "reports", report.id, report);
  },

  // Get all reports for a user
  getByUserId: async (userId: string): Promise<Report[]> => {
    const sql =
      "SELECT * FROM reports WHERE user_id = ? ORDER BY created_at DESC";
    const result = await executeQuery(sql, [userId]);

    const reports: Report[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      reports.push(rowToReport(row));
    }

    return reports;
  },

  // Get reports by location (for map view)
  getByLocation: async (
    minLat: number,
    maxLat: number,
    minLng: number,
    maxLng: number
  ): Promise<Report[]> => {
    const sql = `
      SELECT * FROM reports 
      WHERE location_latitude BETWEEN ? AND ? 
      AND location_longitude BETWEEN ? AND ?
      ORDER BY created_at DESC
    `;
    const result = await executeQuery(sql, [minLat, maxLat, minLng, maxLng]);

    const reports: Report[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      reports.push(rowToReport(row));
    }

    return reports;
  },

  // Get report by ID
  getById: async (reportId: string): Promise<Report | null> => {
    const sql = "SELECT * FROM reports WHERE id = ?";
    const result = await executeQuery(sql, [reportId]);

    if (result.rows.length === 0) return null;

    const row = result.rows.item(0);
    return rowToReport(row);
  },

  // Update report
  update: async (reportId: string, updates: Partial<Report>): Promise<void> => {
    const fields: string[] = [];
    const params: any[] = [];

    if (updates.title !== undefined) {
      fields.push("title = ?");
      params.push(updates.title);
    }
    if (updates.description !== undefined) {
      fields.push("description = ?");
      params.push(updates.description);
    }
    if (updates.category !== undefined) {
      fields.push("category_main = ?", "category_sub = ?");
      params.push(updates.category.main, updates.category.sub);
    }
    if (updates.priority !== undefined) {
      fields.push("priority = ?");
      params.push(updates.priority);
    }
    if (updates.status !== undefined) {
      fields.push("status = ?");
      params.push(updates.status);
    }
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
    if (updates.images !== undefined) {
      fields.push("images = ?");
      params.push(JSON.stringify(updates.images));
    }
    if (updates.voiceNote !== undefined) {
      fields.push("voice_note = ?");
      params.push(updates.voiceNote);
    }
    if (updates.assignedDepartment !== undefined) {
      fields.push("assigned_department = ?");
      params.push(updates.assignedDepartment);
    }
    if (updates.supportCount !== undefined) {
      fields.push("support_count = ?");
      params.push(updates.supportCount);
    }
    if (updates.resolvedAt !== undefined) {
      fields.push("resolved_at = ?");
      params.push(updates.resolvedAt ? dateToString(updates.resolvedAt) : null);
    }

    fields.push("updated_at = ?");
    params.push(dateToString(new Date()));
    params.push(reportId);

    const sql = `UPDATE reports SET ${fields.join(", ")} WHERE id = ?`;
    await executeQuery(sql, params);

    // Add to sync queue
    await syncQueue.add("UPDATE", "reports", reportId, updates);
  },

  // Update report status
  updateStatus: async (
    reportId: string,
    status: Report["status"]
  ): Promise<void> => {
    const updates: Partial<Report> = {
      status,
      ...(status === "resolved" && { resolvedAt: new Date() }),
    };
    await reportDB.update(reportId, updates);
  },

  // Get all reports
  getAll: async (): Promise<Report[]> => {
    const sql = "SELECT * FROM reports ORDER BY created_at DESC";
    const result = await executeQuery(sql);

    const reports: Report[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      reports.push(rowToReport(row));
    }

    return reports;
  },

  // Get reports with filters
  getWithFilters: async (filters: {
    status?: Report["status"][];
    priority?: Report["priority"][];
    category?: string[];
    userId?: string;
    limit?: number;
    offset?: number;
  }): Promise<Report[]> => {
    let sql = "SELECT * FROM reports WHERE 1=1";
    const params: any[] = [];

    if (filters.status && filters.status.length > 0) {
      sql += ` AND status IN (${filters.status.map(() => "?").join(",")})`;
      params.push(...filters.status);
    }

    if (filters.priority && filters.priority.length > 0) {
      sql += ` AND priority IN (${filters.priority.map(() => "?").join(",")})`;
      params.push(...filters.priority);
    }

    if (filters.category && filters.category.length > 0) {
      sql += ` AND category_main IN (${filters.category
        .map(() => "?")
        .join(",")})`;
      params.push(...filters.category);
    }

    if (filters.userId) {
      sql += " AND user_id = ?";
      params.push(filters.userId);
    }

    sql += " ORDER BY created_at DESC";

    if (filters.limit) {
      sql += " LIMIT ?";
      params.push(filters.limit);

      if (filters.offset) {
        sql += " OFFSET ?";
        params.push(filters.offset);
      }
    }

    const result = await executeQuery(sql, params);

    const reports: Report[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      reports.push(rowToReport(row));
    }

    return reports;
  },

  // Delete report
  delete: async (reportId: string): Promise<void> => {
    const sql = "DELETE FROM reports WHERE id = ?";
    await executeQuery(sql, [reportId]);

    // Add to sync queue
    await syncQueue.add("DELETE", "reports", reportId);
  },

  // Get unsynced reports (reports that haven't been sent to server)
  getUnsynced: async (): Promise<Report[]> => {
    const sql =
      "SELECT * FROM reports WHERE is_synced = 0 ORDER BY created_at ASC";
    const result = await executeQuery(sql);

    const reports: Report[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      reports.push(rowToReport(row));
    }

    return reports;
  },

  // Mark report as synced
  markSynced: async (reportId: string): Promise<void> => {
    const sql = "UPDATE reports SET is_synced = 1 WHERE id = ?";
    await executeQuery(sql, [reportId]);
  },

  // Increment support count
  incrementSupport: async (reportId: string): Promise<void> => {
    const sql =
      "UPDATE reports SET support_count = support_count + 1, updated_at = ? WHERE id = ?";
    await executeQuery(sql, [dateToString(new Date()), reportId]);

    // Add to sync queue
    await syncQueue.add("UPDATE", "reports", reportId, {
      supportCount: "INCREMENT",
    });
  },
};

// Helper function to convert database row to Report object
const rowToReport = (row: any): Report => {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    category: {
      main: row.category_main,
      sub: row.category_sub,
    },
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
  };
};

// Database operations for Comments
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
      0, // is_synced - new comments are not synced
      dateToString(comment.createdAt),
    ];

    await executeQuery(sql, params);

    // Add to sync queue
    await syncQueue.add("CREATE", "comments", comment.id, comment);
  },

  getByReportId: async (reportId: string): Promise<Comment[]> => {
    const sql =
      "SELECT * FROM comments WHERE report_id = ? ORDER BY created_at ASC";
    const result = await executeQuery(sql, [reportId]);

    const comments: Comment[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      comments.push({
        id: row.id,
        reportId: row.report_id,
        userId: row.user_id,
        content: row.content,
        isOfficial: Boolean(row.is_official),
        createdAt: stringToDate(row.created_at),
      });
    }

    return comments;
  },

  getById: async (commentId: string): Promise<Comment | null> => {
    const sql = "SELECT * FROM comments WHERE id = ?";
    const result = await executeQuery(sql, [commentId]);

    if (result.rows.length === 0) return null;

    const row = result.rows.item(0);
    return {
      id: row.id,
      reportId: row.report_id,
      userId: row.user_id,
      content: row.content,
      isOfficial: Boolean(row.is_official),
      createdAt: stringToDate(row.created_at),
    };
  },

  update: async (
    commentId: string,
    updates: Partial<Comment>
  ): Promise<void> => {
    const fields: string[] = [];
    const params: any[] = [];

    if (updates.content !== undefined) {
      fields.push("content = ?");
      params.push(updates.content);
    }

    if (fields.length === 0) return;

    params.push(commentId);

    const sql = `UPDATE comments SET ${fields.join(", ")} WHERE id = ?`;
    await executeQuery(sql, params);

    // Add to sync queue
    await syncQueue.add("UPDATE", "comments", commentId, updates);
  },

  delete: async (commentId: string): Promise<void> => {
    const sql = "DELETE FROM comments WHERE id = ?";
    await executeQuery(sql, [commentId]);

    // Add to sync queue
    await syncQueue.add("DELETE", "comments", commentId);
  },

  // Get unsynced comments
  getUnsynced: async (): Promise<Comment[]> => {
    const sql =
      "SELECT * FROM comments WHERE is_synced = 0 ORDER BY created_at ASC";
    const result = await executeQuery(sql);

    const comments: Comment[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      comments.push({
        id: row.id,
        reportId: row.report_id,
        userId: row.user_id,
        content: row.content,
        isOfficial: Boolean(row.is_official),
        createdAt: stringToDate(row.created_at),
      });
    }

    return comments;
  },

  // Mark comment as synced
  markSynced: async (commentId: string): Promise<void> => {
    const sql = "UPDATE comments SET is_synced = 1 WHERE id = ?";
    await executeQuery(sql, [commentId]);
  },
};

// Database operations for Notifications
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

  getByUserId: async (
    userId: string,
    limit?: number
  ): Promise<Notification[]> => {
    let sql =
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC";
    const params: any[] = [userId];

    if (limit) {
      sql += " LIMIT ?";
      params.push(limit);
    }

    const result = await executeQuery(sql, params);

    const notifications: Notification[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      notifications.push({
        id: row.id,
        userId: row.user_id,
        type: row.type,
        title: row.title,
        body: row.body,
        data: JSON.parse(row.data || "{}"),
        read: Boolean(row.read),
        createdAt: stringToDate(row.created_at),
      });
    }

    return notifications;
  },

  getById: async (notificationId: string): Promise<Notification | null> => {
    const sql = "SELECT * FROM notifications WHERE id = ?";
    const result = await executeQuery(sql, [notificationId]);

    if (result.rows.length === 0) return null;

    const row = result.rows.item(0);
    return {
      id: row.id,
      userId: row.user_id,
      type: row.type,
      title: row.title,
      body: row.body,
      data: JSON.parse(row.data || "{}"),
      read: Boolean(row.read),
      createdAt: stringToDate(row.created_at),
    };
  },

  markAsRead: async (notificationId: string): Promise<void> => {
    const sql = "UPDATE notifications SET read = 1 WHERE id = ?";
    await executeQuery(sql, [notificationId]);
  },

  markAllAsRead: async (userId: string): Promise<void> => {
    const sql = "UPDATE notifications SET read = 1 WHERE user_id = ?";
    await executeQuery(sql, [userId]);
  },

  getUnreadCount: async (userId: string): Promise<number> => {
    const sql =
      "SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND read = 0";
    const result = await executeQuery(sql, [userId]);
    return result.rows.item(0).count;
  },

  delete: async (notificationId: string): Promise<void> => {
    const sql = "DELETE FROM notifications WHERE id = ?";
    await executeQuery(sql, [notificationId]);
  },

  deleteOld: async (userId: string, daysOld: number = 30): Promise<void> => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const sql =
      "DELETE FROM notifications WHERE user_id = ? AND created_at < ?";
    await executeQuery(sql, [userId, dateToString(cutoffDate)]);
  },
};

// Sync queue operations for offline support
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

  getAll: async (): Promise<
    Array<{
      id: number;
      operation: "CREATE" | "UPDATE" | "DELETE";
      tableName: string;
      recordId: string;
      data?: any;
      retryCount: number;
      createdAt: Date;
    }>
  > => {
    const sql = "SELECT * FROM sync_queue ORDER BY created_at ASC";
    const result = await executeQuery(sql);

    const items: any[] = [];
    for (let i = 0; i < result.rows.length; i++) {
      const row = result.rows.item(i);
      items.push({
        id: row.id,
        operation: row.operation,
        tableName: row.table_name,
        recordId: row.record_id,
        data: row.data ? JSON.parse(row.data) : null,
        retryCount: row.retry_count,
        createdAt: stringToDate(row.created_at),
      });
    }

    return items;
  },

  remove: async (id: number): Promise<void> => {
    const sql = "DELETE FROM sync_queue WHERE id = ?";
    await executeQuery(sql, [id]);
  },

  incrementRetryCount: async (id: number): Promise<void> => {
    const sql =
      "UPDATE sync_queue SET retry_count = retry_count + 1 WHERE id = ?";
    await executeQuery(sql, [id]);
  },

  removeByRecord: async (
    tableName: string,
    recordId: string
  ): Promise<void> => {
    const sql = "DELETE FROM sync_queue WHERE table_name = ? AND record_id = ?";
    await executeQuery(sql, [tableName, recordId]);
  },

  clear: async (): Promise<void> => {
    const sql = "DELETE FROM sync_queue";
    await executeQuery(sql);
  },

  getCount: async (): Promise<number> => {
    const sql = "SELECT COUNT(*) as count FROM sync_queue";
    const result = await executeQuery(sql);
    return result.rows.item(0).count;
  },
};

// Cached data operations for performance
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

  get: async <T>(key: string): Promise<T | null> => {
    const sql = "SELECT * FROM cached_data WHERE key = ?";
    const result = await executeQuery(sql, [key]);

    if (result.rows.length === 0) return null;

    const row = result.rows.item(0);

    // Check if expired
    if (row.expires_at) {
      const expiresAt = stringToDate(row.expires_at);
      if (new Date() > expiresAt) {
        // Remove expired data
        await cachedDataDB.remove(key);
        return null;
      }
    }

    return JSON.parse(row.data);
  },

  remove: async (key: string): Promise<void> => {
    const sql = "DELETE FROM cached_data WHERE key = ?";
    await executeQuery(sql, [key]);
  },

  clear: async (): Promise<void> => {
    const sql = "DELETE FROM cached_data";
    await executeQuery(sql);
  },

  clearExpired: async (): Promise<void> => {
    const sql =
      "DELETE FROM cached_data WHERE expires_at IS NOT NULL AND expires_at < ?";
    await executeQuery(sql, [dateToString(new Date())]);
  },

  getSize: async (): Promise<number> => {
    const sql = "SELECT COUNT(*) as count FROM cached_data";
    const result = await executeQuery(sql);
    return result.rows.item(0).count;
  },
};

// AsyncStorage wrapper for user preferences and settings
export const preferencesDB = {
  // User preferences
  setUserPreferences: async (
    userId: string,
    preferences: any
  ): Promise<void> => {
    const key = `${STORAGE_KEYS.USER_PREFERENCES}_${userId}`;
    await AsyncStorage.setItem(key, JSON.stringify(preferences));
  },

  getUserPreferences: async (userId: string): Promise<any> => {
    try {
      const key = `${STORAGE_KEYS.USER_PREFERENCES}_${userId}`;
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Error getting user preferences:", error);
      return null;
    }
  },

  removeUserPreferences: async (userId: string): Promise<void> => {
    const key = `${STORAGE_KEYS.USER_PREFERENCES}_${userId}`;
    await AsyncStorage.removeItem(key);
  },

  // App settings
  setAppSettings: async (settings: any): Promise<void> => {
    await AsyncStorage.setItem(
      STORAGE_KEYS.APP_SETTINGS,
      JSON.stringify(settings)
    );
  },

  getAppSettings: async (): Promise<any> => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error("Error getting app settings:", error);
      return {};
    }
  },

  // Individual setting helpers
  setSetting: async (key: string, value: any): Promise<void> => {
    const settings = await preferencesDB.getAppSettings();
    settings[key] = value;
    await preferencesDB.setAppSettings(settings);
  },

  getSetting: async (key: string, defaultValue?: any): Promise<any> => {
    const settings = await preferencesDB.getAppSettings();
    return settings[key] !== undefined ? settings[key] : defaultValue;
  },

  // Clear all preferences
  clearAllPreferences: async (): Promise<void> => {
    const keys = await AsyncStorage.getAllKeys();
    const prefKeys = keys.filter(
      (key) =>
        key.startsWith(STORAGE_KEYS.USER_PREFERENCES) ||
        key === STORAGE_KEYS.APP_SETTINGS
    );
    await AsyncStorage.multiRemove(prefKeys);
  },
};

// Database maintenance and utility functions
export const databaseUtils = {
  // Get database statistics
  getStats: async (): Promise<{
    reports: number;
    users: number;
    comments: number;
    notifications: number;
    syncQueue: number;
    cachedData: number;
  }> => {
    const [reports, users, comments, notifications, syncQueue, cachedData] =
      await Promise.all([
        executeQuery("SELECT COUNT(*) as count FROM reports"),
        executeQuery("SELECT COUNT(*) as count FROM users"),
        executeQuery("SELECT COUNT(*) as count FROM comments"),
        executeQuery("SELECT COUNT(*) as count FROM notifications"),
        executeQuery("SELECT COUNT(*) as count FROM sync_queue"),
        executeQuery("SELECT COUNT(*) as count FROM cached_data"),
      ]);

    return {
      reports: reports.rows.item(0).count,
      users: users.rows.item(0).count,
      comments: comments.rows.item(0).count,
      notifications: notifications.rows.item(0).count,
      syncQueue: syncQueue.rows.item(0).count,
      cachedData: cachedData.rows.item(0).count,
    };
  },

  // Clean up old data
  cleanup: async (): Promise<void> => {
    try {
      // Remove expired cached data
      await cachedDataDB.clearExpired();

      // Remove old notifications (older than 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      await executeQuery("DELETE FROM notifications WHERE created_at < ?", [
        dateToString(thirtyDaysAgo),
      ]);

      // Remove old resolved reports (older than 90 days)
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      await executeQuery(
        'DELETE FROM reports WHERE status = "resolved" AND resolved_at < ?',
        [dateToString(ninetyDaysAgo)]
      );

      console.log("Database cleanup completed");
    } catch (error) {
      console.error("Database cleanup failed:", error);
      throw error;
    }
  },

  // Vacuum database to reclaim space
  vacuum: async (): Promise<void> => {
    if (!database) throw new Error("Database not initialized");

    try {
      await database.executeSql("VACUUM");
      console.log("Database vacuum completed");
    } catch (error) {
      console.error("Database vacuum failed:", error);
      throw error;
    }
  },

  // Export data for backup
  exportData: async (): Promise<{
    reports: Report[];
    users: User[];
    comments: Comment[];
    notifications: Notification[];
  }> => {
    const [reports, users, comments, notifications] = await Promise.all([
      reportDB.getAll(),
      executeQuery("SELECT * FROM users"),
      executeQuery("SELECT * FROM comments"),
      executeQuery("SELECT * FROM notifications"),
    ]);

    const usersData: User[] = [];
    for (let i = 0; i < users.rows.length; i++) {
      const row = users.rows.item(i);
      const user = await userDB.getById(row.id);
      if (user) usersData.push(user);
    }

    const commentsData: Comment[] = [];
    for (let i = 0; i < comments.rows.length; i++) {
      const row = comments.rows.item(i);
      commentsData.push({
        id: row.id,
        reportId: row.report_id,
        userId: row.user_id,
        content: row.content,
        isOfficial: Boolean(row.is_official),
        createdAt: stringToDate(row.created_at),
      });
    }

    const notificationsData: Notification[] = [];
    for (let i = 0; i < notifications.rows.length; i++) {
      const row = notifications.rows.item(i);
      notificationsData.push({
        id: row.id,
        userId: row.user_id,
        type: row.type,
        title: row.title,
        body: row.body,
        data: JSON.parse(row.data || "{}"),
        read: Boolean(row.read),
        createdAt: stringToDate(row.created_at),
      });
    }

    return {
      reports,
      users: usersData,
      comments: commentsData,
      notifications: notificationsData,
    };
  },
};

// Clear all data (for testing/reset purposes)
export const clearAllData = async (): Promise<void> => {
  try {
    if (database) {
      // Clear all tables
      const tables = [
        "reports",
        "users",
        "comments",
        "notifications",
        "sync_queue",
        "cached_data",
      ];
      for (const table of tables) {
        await executeQuery(`DELETE FROM ${table}`);
      }
    }

    // Clear AsyncStorage preferences
    await preferencesDB.clearAllPreferences();
    await setSchemaVersion(0);

    console.log("All data cleared successfully");
  } catch (error) {
    console.error("Error clearing data:", error);
    throw error;
  }
};

// Close database connection
export const closeDatabase = async (): Promise<void> => {
  try {
    if (database) {
      await database.close();
      database = null;
      console.log("Database connection closed");
    }
  } catch (error) {
    console.error("Error closing database:", error);
    throw error;
  }
};

// Check if database is initialized
export const isDatabaseInitialized = (): boolean => {
  return database !== null;
};

// Get database instance (for advanced operations)
export const getDatabaseInstance = (): SQLite.SQLiteDatabase | null => {
  return database;
};
