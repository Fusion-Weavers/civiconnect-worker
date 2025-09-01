import { ValidationError } from "../types";

// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone validation (supports various formats)
export const isValidPhone = (phone: string): boolean => {
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, "");
  const phoneRegex = /^[\+]?[1-9][\d]{6,15}$/; // At least 7 digits total
  return phoneRegex.test(cleanPhone) && cleanPhone.length >= 7;
};

// Password validation
export const isValidPassword = (password: string): boolean => {
  // At least 8 characters, one uppercase, one lowercase, one number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

// Name validation
export const isValidName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 50;
};

// Report description validation
export const isValidDescription = (description: string): boolean => {
  return description.trim().length >= 10 && description.trim().length <= 1000;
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

// User registration validation rules
export const userRegistrationRules = {
  name: (value: string) => {
    if (!value || !isValidName(value)) {
      return "Name must be between 2 and 50 characters";
    }
    return null;
  },
  email: (value: string) => {
    if (value && !isValidEmail(value)) {
      return "Please enter a valid email address";
    }
    return null;
  },
  phone: (value: string) => {
    if (value && !isValidPhone(value)) {
      return "Please enter a valid phone number";
    }
    return null;
  },
  password: (value: string) => {
    if (!value || !isValidPassword(value)) {
      return "Password must be at least 8 characters with uppercase, lowercase, and number";
    }
    return null;
  },
};

// Report creation validation rules
export const reportCreationRules = {
  title: (value: string) => {
    if (!value || value.trim().length < 5 || value.trim().length > 100) {
      return "Title must be between 5 and 100 characters";
    }
    return null;
  },
  description: (value: string) => {
    if (!value || !isValidDescription(value)) {
      return "Description must be between 10 and 1000 characters";
    }
    return null;
  },
  category: (value: { main: string; sub: string }) => {
    if (!value || !value.main || !value.sub) {
      return "Please select a category and subcategory";
    }
    return null;
  },
  priority: (value: string) => {
    if (!value || !["low", "medium", "high", "emergency"].includes(value)) {
      return "Please select a valid priority level";
    }
    return null;
  },
  location: (value: { latitude: number; longitude: number }) => {
    if (!value || !isValidLocation(value.latitude, value.longitude)) {
      return "Please provide a valid location";
    }
    return null;
  },
  images: (value: string[]) => {
    if (!value || value.length === 0) {
      return "At least one image is required";
    }
    if (value.length > 5) {
      return "Maximum 5 images allowed";
    }
    return null;
  },
};
