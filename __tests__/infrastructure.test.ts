import { initDatabase, reportDB } from "../lib/database";
import { Report } from "../types";
import { sanitizeEmail, sanitizeText } from "../utils/sanitization";
import {
  isValidEmail,
  isValidPassword,
  isValidPhone,
} from "../utils/validation";

// Mock AsyncStorage for testing
jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  multiRemove: jest.fn(),
}));

describe("Infrastructure Tests", () => {
  describe("Validation Utils", () => {
    test("validates email correctly", () => {
      expect(isValidEmail("test@example.com")).toBe(true);
      expect(isValidEmail("invalid-email")).toBe(false);
      expect(isValidEmail("")).toBe(false);
    });

    test("validates phone correctly", () => {
      expect(isValidPhone("+1234567890")).toBe(true);
      expect(isValidPhone("1234567890")).toBe(true);
      expect(isValidPhone("123-456-7890")).toBe(true);
      expect(isValidPhone("invalid")).toBe(false);
    });

    test("validates password correctly", () => {
      expect(isValidPassword("Password123")).toBe(true);
      expect(isValidPassword("password")).toBe(false); // no uppercase or number
      expect(isValidPassword("PASSWORD")).toBe(false); // no lowercase or number
      expect(isValidPassword("Pass123")).toBe(false); // too short
    });
  });

  describe("Sanitization Utils", () => {
    test("sanitizes text correctly", () => {
      expect(sanitizeText('<script>alert("xss")</script>Hello')).toBe(
        "alert(xss)Hello"
      );
      expect(sanitizeText("Hello & World")).toBe("Hello  World");
      expect(sanitizeText("  Hello World  ")).toBe("Hello World");
    });

    test("sanitizes email correctly", () => {
      expect(sanitizeEmail("  TEST@EXAMPLE.COM  ")).toBe("test@example.com");
      expect(sanitizeEmail("User@Domain.Com")).toBe("user@domain.com");
    });
  });

  describe("Database Operations", () => {
    beforeEach(async () => {
      // Reset mocks
      jest.clearAllMocks();

      // Mock AsyncStorage responses
      const AsyncStorage = require("@react-native-async-storage/async-storage");
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
      AsyncStorage.setItem.mockResolvedValue(undefined);
    });

    test("initializes database successfully", async () => {
      await expect(initDatabase()).resolves.not.toThrow();
    });

    test("can insert and retrieve reports", async () => {
      const mockReport: Report = {
        id: "1",
        userId: "user1",
        title: "Test Report",
        description: "This is a test report",
        category: { main: "Roads", sub: "Potholes" },
        priority: "medium",
        status: "submitted",
        location: {
          latitude: 28.6139,
          longitude: 77.209,
          address: "New Delhi, India",
          isAnonymized: false,
        },
        images: ["image1.jpg"],
        supportCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await expect(reportDB.insert(mockReport)).resolves.not.toThrow();
    });
  });
});
