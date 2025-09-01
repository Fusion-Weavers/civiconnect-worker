import { AuthService } from "../lib/auth";

describe("AuthService", () => {
  describe("login", () => {
    it("should login with valid email and password", async () => {
      const result = await AuthService.login({
        emailOrPhone: "test@example.com",
        password: "password123",
      });

      expect(result.user).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.user.email).toBe("test@example.com");
    });

    it("should login with valid phone and password", async () => {
      const result = await AuthService.login({
        emailOrPhone: "+1234567890",
        password: "password123",
      });

      expect(result.user).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.user.phone).toBe("+1234567890");
    });

    it("should throw error for invalid credentials", async () => {
      await expect(
        AuthService.login({
          emailOrPhone: "test@example.com",
          password: "wrongpassword",
        })
      ).rejects.toThrow("Invalid credentials");
    });

    it("should throw error for invalid email format", async () => {
      await expect(
        AuthService.login({
          emailOrPhone: "invalid-email",
          password: "password123",
        })
      ).rejects.toThrow("Invalid email or phone number format");
    });
  });

  describe("register", () => {
    it("should register with valid user data", async () => {
      const userData = {
        name: "John Doe",
        email: "john@example.com",
        preferences: {
          notifications: true,
          locationSharing: true,
          anonymousReporting: false,
        },
      };

      const result = await AuthService.register({
        userData,
        password: "password123",
      });

      expect(result.user).toBeDefined();
      expect(result.token).toBeDefined();
      expect(result.user.name).toBe("John Doe");
      expect(result.user.email).toBe("john@example.com");
    });

    it("should throw error for missing name", async () => {
      const userData = {
        email: "john@example.com",
      };

      await expect(
        AuthService.register({
          userData,
          password: "password123",
        })
      ).rejects.toThrow("Name is required");
    });

    it("should throw error for duplicate email", async () => {
      const userData = {
        name: "John Doe",
        email: "test@example.com",
      };

      await expect(
        AuthService.register({
          userData,
          password: "password123",
        })
      ).rejects.toThrow("Email already exists");
    });
  });

  describe("refreshToken", () => {
    it("should refresh valid token", async () => {
      const newToken = await AuthService.refreshToken("mock_jwt_token_123");
      expect(newToken).toContain("refreshed_jwt_token");
    });

    it("should throw error for invalid token", async () => {
      await expect(AuthService.refreshToken("invalid_token")).rejects.toThrow(
        "Invalid token"
      );
    });
  });

  describe("validateToken", () => {
    it("should validate mock token", async () => {
      const isValid = await AuthService.validateToken("mock_jwt_token_123");
      expect(isValid).toBe(true);
    });

    it("should invalidate invalid token", async () => {
      const isValid = await AuthService.validateToken("invalid_token");
      expect(isValid).toBe(false);
    });
  });
});
