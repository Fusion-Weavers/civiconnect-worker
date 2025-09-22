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

// Sanitize employee ID (uppercase alphanumeric)
export const sanitizeEmployeeId = (employeeId: string): string => {
  if (!employeeId) return "";

  return employeeId
    .replace(/[^A-Z0-9]/gi, "") // Remove non-alphanumeric
    .toUpperCase()
    .substring(0, 10); // Limit to 10 characters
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

// Sanitize task notes and descriptions
export const sanitizeTaskContent = (content: string): string => {
  if (!content) return "";

  return content
    .replace(/<[^>]*>/g, "") // Remove HTML tags
    .replace(/[<>'"&]/g, "") // Remove dangerous characters
    .replace(/\n{3,}/g, "\n\n") // Limit consecutive newlines
    .trim();
};

// Remove sensitive EXIF data from image metadata
export const sanitizeImageMetadata = (imageUri: string): string => {
  // This is a placeholder - actual EXIF removal would be done
  // during image processing before upload
  return imageUri;
};

// Sanitize task data before submission
export const sanitizeTaskData = (taskData: any) => {
  return {
    ...taskData,
    title: sanitizeText(taskData.title),
    description: sanitizeText(taskData.description),
    completionNotes: taskData.completionNotes ? sanitizeTaskContent(taskData.completionNotes) : undefined,
    rejectionNotes: taskData.rejectionNotes ? sanitizeTaskContent(taskData.rejectionNotes) : undefined,
    // Keep other fields as-is (they should be validated separately)
  };
};

// Sanitize worker profile data
export const sanitizeWorkerProfile = (profileData: any) => {
  return {
    ...profileData,
    name: sanitizeText(profileData.name),
    employeeId: sanitizeEmployeeId(profileData.employeeId),
    department: sanitizeText(profileData.department),
    position: sanitizeText(profileData.position),
    phone: sanitizePhoneNumber(profileData.phone),
    // Keep other fields as-is
  };
};

// Sanitize location data for privacy (worker context)
export const sanitizeLocation = (
  latitude: number,
  longitude: number,
  precision: 'exact' | 'approximate' | 'area' = 'exact'
): { latitude: number; longitude: number } => {
  if (precision === 'exact') {
    return { latitude, longitude };
  }

  // Add small random offset for reduced precision
  const offset = precision === 'approximate' ? 0.001 : 0.01; // ~100m or ~1km radius
  const randomLat = (Math.random() - 0.5) * offset;
  const randomLng = (Math.random() - 0.5) * offset;

  return {
    latitude: Math.round((latitude + randomLat) * 10000) / 10000,
    longitude: Math.round((longitude + randomLng) * 10000) / 10000,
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
