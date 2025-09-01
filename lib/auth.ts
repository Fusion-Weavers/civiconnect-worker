import { User } from "../types";
import { isValidEmail, isValidPhone } from "../utils/validation";

// Mock API responses - replace with actual API calls
export interface LoginRequest {
  emailOrPhone: string;
  password: string;
}

export interface RegisterRequest {
  userData: Partial<User>;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Mock authentication service
export class AuthService {
  private static readonly MOCK_DELAY = 1000; // Simulate network delay

  static async login(request: LoginRequest): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, this.MOCK_DELAY));

    // Mock validation
    if (!request.emailOrPhone || !request.password) {
      throw new Error("Email/phone and password are required");
    }

    // Mock authentication logic
    if (request.password === "wrongpassword") {
      throw new Error("Invalid credentials");
    }

    const isEmail = isValidEmail(request.emailOrPhone);
    const isPhone = isValidPhone(request.emailOrPhone);

    if (!isEmail && !isPhone) {
      throw new Error("Invalid email or phone number format");
    }

    // Create mock user
    const mockUser: User = {
      id: Date.now().toString(),
      email: isEmail ? request.emailOrPhone : undefined,
      phone: isPhone ? request.emailOrPhone : undefined,
      name: "Test User",
      preferences: {
        notifications: true,
        locationSharing: true,
        anonymousReporting: false,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return {
      user: mockUser,
      token: `mock_jwt_token_${Date.now()}`,
    };
  }

  static async register(request: RegisterRequest): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, this.MOCK_DELAY));

    // Mock validation
    if (!request.userData.name) {
      throw new Error("Name is required");
    }

    if (!request.userData.email && !request.userData.phone) {
      throw new Error("Either email or phone number is required");
    }

    if (!request.password) {
      throw new Error("Password is required");
    }

    // Mock duplicate check
    if (request.userData.email === "test@example.com") {
      throw new Error("Email already exists");
    }

    if (request.userData.phone === "+1234567890") {
      throw new Error("Phone number already exists");
    }

    // Create mock user
    const mockUser: User = {
      id: Date.now().toString(),
      ...request.userData,
      preferences: {
        notifications: true,
        locationSharing: true,
        anonymousReporting: false,
        ...request.userData.preferences,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    } as User;

    return {
      user: mockUser,
      token: `mock_jwt_token_${Date.now()}`,
    };
  }

  static async refreshToken(currentToken: string): Promise<string> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Mock token refresh
    if (!currentToken || currentToken === "invalid_token") {
      throw new Error("Invalid token");
    }

    return `refreshed_jwt_token_${Date.now()}`;
  }

  static async validateToken(token: string): Promise<boolean> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Mock token validation
    return (
      token.startsWith("mock_jwt_token") ||
      token.startsWith("refreshed_jwt_token")
    );
  }
}
