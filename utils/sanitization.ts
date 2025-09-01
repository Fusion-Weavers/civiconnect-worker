// Text sanitization utilities

// Remove HTML tags and dangerous characters
export const sanitizeText = (text: string): string => {
  if (!text) return "";

  return text
    .replace(/<[^>]*>/g, "") // Remove HTML tags
    .replace(/[<>'"&]/g, "") // Remove dangerous characters
    .trim();
};

// Sanitize user input for display
export const sanitizeUserInput = (input: string): string => {
  if (!input) return "";

  return input
    .replace(/[<>]/g, "") // Remove angle brackets
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+=/gi, "") // Remove event handlers
    .trim();
};

// Sanitize file names
export const sanitizeFileName = (fileName: string): string => {
  if (!fileName) return "";

  return fileName
    .replace(/[^a-zA-Z0-9._-]/g, "_") // Replace special chars with underscore
    .replace(/_{2,}/g, "_") // Replace multiple underscores with single
    .toLowerCase();
};

// Sanitize phone number (remove formatting)
export const sanitizePhoneNumber = (phone: string): string => {
  if (!phone) return "";

  return phone.replace(/[\s\-\(\)\+]/g, "");
};

// Sanitize email (lowercase and trim)
export const sanitizeEmail = (email: string): string => {
  if (!email) return "";

  return email.toLowerCase().trim();
};

// Remove sensitive EXIF data from image metadata
export const sanitizeImageMetadata = (imageUri: string): string => {
  // This is a placeholder - actual EXIF removal would be done
  // during image processing before upload
  return imageUri;
};

// Sanitize location data for privacy
export const sanitizeLocation = (
  latitude: number,
  longitude: number,
  anonymize: boolean = false
): { latitude: number; longitude: number } => {
  if (!anonymize) {
    return { latitude, longitude };
  }

  // Add small random offset for anonymization (within ~100m radius)
  const offset = 0.001; // Approximately 100 meters
  const randomLat = (Math.random() - 0.5) * offset;
  const randomLng = (Math.random() - 0.5) * offset;

  return {
    latitude: latitude + randomLat,
    longitude: longitude + randomLng,
  };
};

// Sanitize report content before submission
export const sanitizeReportData = (reportData: any) => {
  return {
    ...reportData,
    title: sanitizeText(reportData.title),
    description: sanitizeText(reportData.description),
    // Sanitize other fields as needed
  };
};

// General purpose deep sanitization for objects
export const deepSanitize = (obj: any): any => {
  if (typeof obj === "string") {
    return sanitizeText(obj);
  }

  if (Array.isArray(obj)) {
    return obj.map(deepSanitize);
  }

  if (obj && typeof obj === "object") {
    const sanitized: any = {};
    Object.keys(obj).forEach((key) => {
      sanitized[key] = deepSanitize(obj[key]);
    });
    return sanitized;
  }

  return obj;
};
