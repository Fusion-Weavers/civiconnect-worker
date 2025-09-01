import {
  cachedDataDB,
  clearAllData,
  closeDatabase,
  commentDB,
  databaseUtils,
  initDatabase,
  notificationDB,
  preferencesDB,
  reportDB,
  syncQueue,
  userDB,
} from "../lib/database";
import { Comment, Notification, Report, User } from "../types";

// Mock SQLite for testing
jest.mock("react-native-sqlite-storage", () => ({
  DEBUG: jest.fn(),
  enablePromise: jest.fn(),
  openDatabase: jest.fn(() => ({
    executeSql: jest.fn(() =>
      Promise.resolve([{ rows: { length: 0, item: jest.fn() } }])
    ),
    close: jest.fn(() => Promise.resolve()),
  })),
}));

// Mock AsyncStorage
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
  multiRemove: jest.fn(() => Promise.resolve()),
  getAllKeys: jest.fn(() => Promise.resolve([])),
}));

describe("Database", () => {
  beforeAll(async () => {
    await initDatabase();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  beforeEach(async () => {
    await clearAllData();
  });

  describe("User Operations", () => {
    const mockUser: User = {
      id: "user-1",
      email: "test@example.com",
      name: "Test User",
      preferences: {
        notifications: true,
        locationSharing: true,
        anonymousReporting: false,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("should insert and retrieve a user", async () => {
      await userDB.insert(mockUser);
      const retrievedUser = await userDB.getById("user-1");

      expect(retrievedUser).toBeTruthy();
      expect(retrievedUser?.id).toBe("user-1");
      expect(retrievedUser?.email).toBe("test@example.com");
      expect(retrievedUser?.name).toBe("Test User");
    });

    it("should update user preferences", async () => {
      await userDB.insert(mockUser);

      await userDB.update("user-1", {
        preferences: {
          notifications: false,
          locationSharing: false,
          anonymousReporting: true,
        },
      });

      const updatedUser = await userDB.getById("user-1");
      expect(updatedUser?.preferences.notifications).toBe(false);
      expect(updatedUser?.preferences.anonymousReporting).toBe(true);
    });

    it("should find user by email", async () => {
      await userDB.insert(mockUser);
      const foundUser = await userDB.getByEmail("test@example.com");

      expect(foundUser).toBeTruthy();
      expect(foundUser?.id).toBe("user-1");
    });
  });

  describe("Report Operations", () => {
    const mockReport: Report = {
      id: "report-1",
      userId: "user-1",
      title: "Pothole on Main Street",
      description: "Large pothole causing traffic issues",
      category: {
        main: "Roads",
        sub: "Potholes",
      },
      priority: "high",
      status: "submitted",
      location: {
        latitude: 40.7128,
        longitude: -74.006,
        address: "123 Main St, New York, NY",
        isAnonymized: false,
      },
      images: ["image1.jpg", "image2.jpg"],
      supportCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it("should insert and retrieve a report", async () => {
      await reportDB.insert(mockReport);
      const retrievedReport = await reportDB.getById("report-1");

      expect(retrievedReport).toBeTruthy();
      expect(retrievedReport?.id).toBe("report-1");
      expect(retrievedReport?.title).toBe("Pothole on Main Street");
      expect(retrievedReport?.category.main).toBe("Roads");
      expect(retrievedReport?.images).toHaveLength(2);
    });

    it("should update report status", async () => {
      await reportDB.insert(mockReport);
      await reportDB.updateStatus("report-1", "in_progress");

      const updatedReport = await reportDB.getById("report-1");
      expect(updatedReport?.status).toBe("in_progress");
    });

    it("should get reports by user ID", async () => {
      await reportDB.insert(mockReport);
      await reportDB.insert({
        ...mockReport,
        id: "report-2",
        title: "Another report",
      });

      const userReports = await reportDB.getByUserId("user-1");
      expect(userReports).toHaveLength(2);
    });

    it("should get reports by location", async () => {
      await reportDB.insert(mockReport);

      const nearbyReports = await reportDB.getByLocation(
        40.7,
        40.8,
        -74.1,
        -74.0
      );
      expect(nearbyReports).toHaveLength(1);
      expect(nearbyReports[0].id).toBe("report-1");
    });

    it("should increment support count", async () => {
      await reportDB.insert(mockReport);
      await reportDB.incrementSupport("report-1");

      const updatedReport = await reportDB.getById("report-1");
      expect(updatedReport?.supportCount).toBe(1);
    });
  });

  describe("Comment Operations", () => {
    const mockComment: Comment = {
      id: "comment-1",
      reportId: "report-1",
      userId: "user-1",
      content: "I saw this pothole too!",
      isOfficial: false,
      createdAt: new Date(),
    };

    it("should insert and retrieve comments", async () => {
      await commentDB.insert(mockComment);
      const comments = await commentDB.getByReportId("report-1");

      expect(comments).toHaveLength(1);
      expect(comments[0].content).toBe("I saw this pothole too!");
      expect(comments[0].isOfficial).toBe(false);
    });

    it("should update comment content", async () => {
      await commentDB.insert(mockComment);
      await commentDB.update("comment-1", { content: "Updated comment" });

      const updatedComment = await commentDB.getById("comment-1");
      expect(updatedComment?.content).toBe("Updated comment");
    });
  });

  describe("Notification Operations", () => {
    const mockNotification: Notification = {
      id: "notification-1",
      userId: "user-1",
      type: "status_update",
      title: "Report Status Updated",
      body: "Your report has been assigned to the Roads Department",
      data: { reportId: "report-1" },
      read: false,
      createdAt: new Date(),
    };

    it("should insert and retrieve notifications", async () => {
      await notificationDB.insert(mockNotification);
      const notifications = await notificationDB.getByUserId("user-1");

      expect(notifications).toHaveLength(1);
      expect(notifications[0].title).toBe("Report Status Updated");
      expect(notifications[0].read).toBe(false);
    });

    it("should mark notification as read", async () => {
      await notificationDB.insert(mockNotification);
      await notificationDB.markAsRead("notification-1");

      const notification = await notificationDB.getById("notification-1");
      expect(notification?.read).toBe(true);
    });

    it("should get unread count", async () => {
      await notificationDB.insert(mockNotification);
      await notificationDB.insert({
        ...mockNotification,
        id: "notification-2",
        title: "Another notification",
      });

      const unreadCount = await notificationDB.getUnreadCount("user-1");
      expect(unreadCount).toBe(2);

      await notificationDB.markAsRead("notification-1");
      const updatedCount = await notificationDB.getUnreadCount("user-1");
      expect(updatedCount).toBe(1);
    });
  });

  describe("Sync Queue Operations", () => {
    it("should add and retrieve sync operations", async () => {
      await syncQueue.add("CREATE", "reports", "report-1", {
        title: "Test Report",
      });

      const operations = await syncQueue.getAll();
      expect(operations).toHaveLength(1);
      expect(operations[0].operation).toBe("CREATE");
      expect(operations[0].tableName).toBe("reports");
      expect(operations[0].recordId).toBe("report-1");
    });

    it("should increment retry count", async () => {
      await syncQueue.add("CREATE", "reports", "report-1", {
        title: "Test Report",
      });
      const operations = await syncQueue.getAll();
      const operationId = operations[0].id;

      await syncQueue.incrementRetryCount(operationId);

      const updatedOperations = await syncQueue.getAll();
      expect(updatedOperations[0].retryCount).toBe(1);
    });

    it("should remove sync operations", async () => {
      await syncQueue.add("CREATE", "reports", "report-1", {
        title: "Test Report",
      });
      const operations = await syncQueue.getAll();
      const operationId = operations[0].id;

      await syncQueue.remove(operationId);

      const remainingOperations = await syncQueue.getAll();
      expect(remainingOperations).toHaveLength(0);
    });
  });

  describe("Cached Data Operations", () => {
    it("should set and get cached data", async () => {
      const testData = { key: "value", number: 42 };
      await cachedDataDB.set("test-key", testData);

      const retrievedData = await cachedDataDB.get("test-key");
      expect(retrievedData).toEqual(testData);
    });

    it("should handle expired cached data", async () => {
      const testData = { key: "value" };

      // Set data that expires in -1 minutes (already expired)
      await cachedDataDB.set("expired-key", testData, -1);

      const retrievedData = await cachedDataDB.get("expired-key");
      expect(retrievedData).toBeNull();
    });

    it("should clear expired data", async () => {
      await cachedDataDB.set("valid-key", { data: "valid" }, 60);
      await cachedDataDB.set("expired-key", { data: "expired" }, -1);

      await cachedDataDB.clearExpired();

      const validData = await cachedDataDB.get("valid-key");
      const expiredData = await cachedDataDB.get("expired-key");

      expect(validData).toBeTruthy();
      expect(expiredData).toBeNull();
    });
  });

  describe("Preferences Operations", () => {
    it("should set and get user preferences", async () => {
      const preferences = {
        theme: "dark",
        language: "en",
        notifications: true,
      };

      await preferencesDB.setUserPreferences("user-1", preferences);
      const retrievedPrefs = await preferencesDB.getUserPreferences("user-1");

      expect(retrievedPrefs).toEqual(preferences);
    });

    it("should set and get app settings", async () => {
      const settings = {
        apiUrl: "https://api.example.com",
        timeout: 5000,
      };

      await preferencesDB.setAppSettings(settings);
      const retrievedSettings = await preferencesDB.getAppSettings();

      expect(retrievedSettings).toEqual(settings);
    });

    it("should set individual settings", async () => {
      await preferencesDB.setSetting("theme", "dark");
      await preferencesDB.setSetting("language", "es");

      const theme = await preferencesDB.getSetting("theme");
      const language = await preferencesDB.getSetting("language");
      const defaultValue = await preferencesDB.getSetting(
        "nonexistent",
        "default"
      );

      expect(theme).toBe("dark");
      expect(language).toBe("es");
      expect(defaultValue).toBe("default");
    });
  });

  describe("Database Utils", () => {
    it("should get database statistics", async () => {
      // Add some test data
      const mockUser: User = {
        id: "user-1",
        name: "Test User",
        email: "test@example.com",
        preferences: {
          notifications: true,
          locationSharing: true,
          anonymousReporting: false,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockReport: Report = {
        id: "report-1",
        userId: "user-1",
        title: "Test Report",
        description: "Test Description",
        category: { main: "Roads", sub: "Potholes" },
        priority: "medium",
        status: "submitted",
        location: {
          latitude: 0,
          longitude: 0,
          address: "Test Address",
          isAnonymized: false,
        },
        images: [],
        supportCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await userDB.insert(mockUser);
      await reportDB.insert(mockReport);
      await syncQueue.add("CREATE", "reports", "report-1", mockReport);

      const stats = await databaseUtils.getStats();

      expect(stats.users).toBeGreaterThanOrEqual(0);
      expect(stats.reports).toBeGreaterThanOrEqual(0);
      expect(stats.syncQueue).toBeGreaterThanOrEqual(0);
    });
  });
});
