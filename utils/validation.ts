import { ValidationError } from "../types";

// Phone validation (primary login method for workers)
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/; // Basic international phone regex
  return phoneRegex.test(phone.replace(/\s|-/g, ""));
};

// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password validation (updated to match login.tsx: at least 6 characters)
export const isValidPassword = (password: string): boolean => {
  return password.length >= 6;
};

// Employee ID validation
export const isValidEmployeeId = (employeeId: string): boolean => {
  // Employee ID should be alphanumeric, 4-10 characters
  const employeeIdRegex = /^[A-Z0-9]{4,10}$/;
  return employeeIdRegex.test(employeeId.toUpperCase());
};

// Name validation
export const isValidName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 50;
};

// Task description validation (for task completion/rejection notes)
export const isValidTaskNotes = (notes: string): boolean => {
  return notes.trim().length >= 5 && notes.trim().length <= 500;
};

// Task completion notes validation (more detailed)
export const isValidCompletionNotes = (notes: string): boolean => {
  return notes.trim().length >= 10 && notes.trim().length <= 1000;
};

// Rejection reason validation
export const isValidRejectionReason = (reason: string): boolean => {
  const validReasons = [
    "insufficient_info",
    "location_inaccessible",
    "outside_scope",
    "duplicate_task",
    "safety_concern",
    "resource_unavailable"
  ];
  return validReasons.includes(reason);
};

// Location validation
export const isValidLocation = (
  latitude: number,
  longitude: number
): boolean => {
  return (
    latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180
  );
};

// OTP validation (6-digit code)
export const isValidOTP = (otp: string): boolean => {
  const otpRegex = /^\d{6}$/;
  return otpRegex.test(otp);
};

// Task priority validation
export const isValidTaskPriority = (priority: string): boolean => {
  const validPriorities = ["Low", "Medium", "High", "Critical"];
  return validPriorities.includes(priority);
};

// Department validation
export const isValidDepartment = (department: string): boolean => {
  const validDepartments = [
    "Public Works",
    "Utilities",
    "Parks and Recreation",
    "Public Safety",
    "Transportation",
    "Environmental Services",
    "Building Maintenance"
  ];
  return validDepartments.includes(department);
};

// Position validation
export const isValidPosition = (position: string): boolean => {
  return position.trim().length >= 2 && position.trim().length <= 50;
};

// Generic form validation
export const validateForm = <T extends Record<string, any>>(
  data: T,
  rules: Record<keyof T, (value: any) => string | null>
): ValidationError[] => {
  const errors: ValidationError[] = [];

  Object.entries(rules).forEach(([field, validator]) => {
    const error = validator(data[field]);
    if (error) {
      errors.push({ field, message: error });
    }
  });

  return errors;
};

// Worker login validation rules (phone + password)
export const workerLoginRules = {
  phone: (value: string) => {
    if (!value || !isValidPhone(value)) {
      return "Please enter a valid phone number";
    }
    return null;
  },
  password: (value: string) => {
    if (!value || !isValidPassword(value)) {
      return "Password must be at least 6 characters";
    }
    return null;
  },
};

// OTP verification validation rules
export const otpVerificationRules = {
  otp: (value: string) => {
    if (!value || !isValidOTP(value)) {
      return "Please enter a valid 6-digit OTP code";
    }
    return null;
  },
};

// Task completion validation rules
export const taskCompletionRules = {
  completionNotes: (value: string) => {
    if (!value || !isValidCompletionNotes(value)) {
      return "Completion notes must be between 10 and 1000 characters";
    }
    return null;
  },
  photos: (value: string[]) => {
    if (!value || value.length < 2) {
      return "At least 2 photos are required (before and after)";
    }
    if (value.length > 10) {
      return "Maximum 10 photos allowed";
    }
    return null;
  },
};

// Task rejection validation rules
export const taskRejectionRules = {
  reason: (value: string) => {
    if (!value || !isValidRejectionReason(value)) {
      return "Please select a valid rejection reason";
    }
    return null;
  },
  rejectionNotes: (value: string) => {
    if (!value || !isValidTaskNotes(value)) {
      return "Rejection notes must be between 5 and 500 characters";
    }
    return null;
  },
  photos: (value: string[]) => {
    if (!value || value.length === 0) {
      return "At least one photo is required for rejection";
    }
    if (value.length > 5) {
      return "Maximum 5 photos allowed";
    }
    return null;
  },
};

// Worker profile validation rules
export const workerProfileRules = {
  name: (value: string) => {
    if (!value || !isValidName(value)) {
      return "Name must be between 2 and 50 characters";
    }
    return null;
  },
  employeeId: (value: string) => {
    if (!value || !isValidEmployeeId(value)) {
      return "Employee ID must be 4-10 alphanumeric characters";
    }
    return null;
  },
  department: (value: string) => {
    if (!value || !isValidDepartment(value)) {
      return "Please select a valid department";
    }
    return null;
  },
  position: (value: string) => {
    if (!value || !isValidPosition(value)) {
      return "Position must be between 2 and 50 characters";
    }
    return null;
  },
  phone: (value: string) => {
    if (!value || !isValidPhone(value)) {
      return "Please enter a valid phone number";
    }
    return null;
  },
};
