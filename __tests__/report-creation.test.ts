import { reportCreationRules } from "../utils/validation";

describe("Report Creation Wizard", () => {
  describe("Validation Rules", () => {
    test("title validation should work correctly", () => {
      expect(reportCreationRules.title("")).toBeTruthy(); // Empty title should fail
      expect(reportCreationRules.title("Hi")).toBeTruthy(); // Too short should fail
      expect(reportCreationRules.title("Valid title here")).toBeNull(); // Valid title should pass
      expect(reportCreationRules.title("A".repeat(101))).toBeTruthy(); // Too long should fail
    });

    test("description validation should work correctly", () => {
      expect(reportCreationRules.description("")).toBeTruthy(); // Empty description should fail
      expect(reportCreationRules.description("Too short")).toBeTruthy(); // Too short should fail
      expect(
        reportCreationRules.description(
          "This is a valid description with enough characters"
        )
      ).toBeNull(); // Valid description should pass
      expect(reportCreationRules.description("A".repeat(1001))).toBeTruthy(); // Too long should fail
    });

    test("category validation should work correctly", () => {
      expect(reportCreationRules.category({ main: "", sub: "" })).toBeTruthy(); // Empty category should fail
      expect(
        reportCreationRules.category({ main: "roads", sub: "" })
      ).toBeTruthy(); // Missing subcategory should fail
      expect(
        reportCreationRules.category({ main: "roads", sub: "potholes" })
      ).toBeNull(); // Valid category should pass
    });

    test("priority validation should work correctly", () => {
      expect(reportCreationRules.priority("")).toBeTruthy(); // Empty priority should fail
      expect(reportCreationRules.priority("invalid")).toBeTruthy(); // Invalid priority should fail
      expect(reportCreationRules.priority("low")).toBeNull(); // Valid priority should pass
      expect(reportCreationRules.priority("medium")).toBeNull(); // Valid priority should pass
      expect(reportCreationRules.priority("high")).toBeNull(); // Valid priority should pass
      expect(reportCreationRules.priority("emergency")).toBeNull(); // Valid priority should pass
    });
  });

  describe("Form Data Structure", () => {
    test("should validate complete form data structure", () => {
      const validFormData = {
        title: "Test Report Title",
        description:
          "This is a detailed description of the issue that needs to be reported",
        category: { main: "roads", sub: "potholes" },
        priority: "medium" as const,
      };

      expect(reportCreationRules.title(validFormData.title)).toBeNull();
      expect(
        reportCreationRules.description(validFormData.description)
      ).toBeNull();
      expect(reportCreationRules.category(validFormData.category)).toBeNull();
      expect(reportCreationRules.priority(validFormData.priority)).toBeNull();
    });

    test("should handle edge cases for character limits", () => {
      // Test minimum valid lengths
      expect(reportCreationRules.title("12345")).toBeNull(); // Exactly 5 chars
      expect(reportCreationRules.description("1234567890")).toBeNull(); // Exactly 10 chars

      // Test maximum valid lengths
      expect(reportCreationRules.title("A".repeat(100))).toBeNull(); // Exactly 100 chars
      expect(reportCreationRules.description("A".repeat(1000))).toBeNull(); // Exactly 1000 chars

      // Test just over limits
      expect(reportCreationRules.title("1234")).toBeTruthy(); // 4 chars - too short
      expect(reportCreationRules.description("123456789")).toBeTruthy(); // 9 chars - too short
    });
  });
});
