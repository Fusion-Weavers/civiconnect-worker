import {
  isValidEmail,
  isValidName,
  isValidPassword,
  isValidPhone,
  userRegistrationRules,
  validateForm,
} from "../utils/validation";

describe("Validation Utils", () => {
  describe("isValidEmail", () => {
    it("should validate correct email formats", () => {
      expect(isValidEmail("test@example.com")).toBe(true);
      expect(isValidEmail("user.name@domain.co.uk")).toBe(true);
      expect(isValidEmail("user+tag@example.org")).toBe(true);
    });

    it("should reject invalid email formats", () => {
      expect(isValidEmail("invalid-email")).toBe(false);
      expect(isValidEmail("@example.com")).toBe(false);
      expect(isValidEmail("test@")).toBe(false);
      expect(isValidEmail("")).toBe(false);
    });
  });

  describe("isValidPhone", () => {
    it("should validate correct phone formats", () => {
      expect(isValidPhone("+1234567890")).toBe(true);
      expect(isValidPhone("1234567890")).toBe(true);
      expect(isValidPhone("+91 98765 43210")).toBe(true);
      expect(isValidPhone("(555) 123-4567")).toBe(true);
    });

    it("should reject invalid phone formats", () => {
      expect(isValidPhone("123")).toBe(false);
      expect(isValidPhone("abc123")).toBe(false);
      expect(isValidPhone("")).toBe(false);
      expect(isValidPhone("+")).toBe(false);
    });
  });

  describe("isValidPassword", () => {
    it("should validate strong passwords", () => {
      expect(isValidPassword("Password123")).toBe(true);
      expect(isValidPassword("MySecure1Pass")).toBe(true);
      expect(isValidPassword("Test@123")).toBe(true);
    });

    it("should reject weak passwords", () => {
      expect(isValidPassword("password")).toBe(false); // No uppercase or number
      expect(isValidPassword("PASSWORD")).toBe(false); // No lowercase or number
      expect(isValidPassword("Password")).toBe(false); // No number
      expect(isValidPassword("Pass1")).toBe(false); // Too short
      expect(isValidPassword("")).toBe(false);
    });
  });

  describe("isValidName", () => {
    it("should validate correct names", () => {
      expect(isValidName("John Doe")).toBe(true);
      expect(isValidName("Alice")).toBe(true);
      expect(isValidName("Jean-Pierre")).toBe(true);
    });

    it("should reject invalid names", () => {
      expect(isValidName("A")).toBe(false); // Too short
      expect(isValidName("")).toBe(false);
      expect(isValidName("   ")).toBe(false); // Only spaces
      expect(isValidName("A".repeat(51))).toBe(false); // Too long
    });
  });

  describe("validateForm", () => {
    it("should validate registration form correctly", () => {
      const validData = {
        name: "John Doe",
        email: "john@example.com",
        phone: "+1234567890",
        password: "Password123",
      };

      const errors = validateForm(validData, userRegistrationRules);
      expect(errors).toHaveLength(0);
    });

    it("should return errors for invalid registration data", () => {
      const invalidData = {
        name: "A", // Too short
        email: "invalid-email", // Invalid format
        phone: "123", // Too short
        password: "weak", // Too weak
      };

      const errors = validateForm(invalidData, userRegistrationRules);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some((e) => e.field === "name")).toBe(true);
      expect(errors.some((e) => e.field === "email")).toBe(true);
      expect(errors.some((e) => e.field === "phone")).toBe(true);
      expect(errors.some((e) => e.field === "password")).toBe(true);
    });

    it("should allow empty optional fields", () => {
      const dataWithEmptyOptionals = {
        name: "John Doe",
        email: "", // Empty but optional
        phone: "+1234567890",
        password: "Password123",
      };

      const errors = validateForm(
        dataWithEmptyOptionals,
        userRegistrationRules
      );
      expect(errors.some((e) => e.field === "email")).toBe(false);
    });
  });
});
