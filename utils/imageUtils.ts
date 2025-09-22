import * as ImageManipulator from "expo-image-manipulator";
import { APP_CONFIG } from "../constants";

export interface ImageProcessingOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: ImageManipulator.SaveFormat;
}

export interface TaskPhotoOptions extends ImageProcessingOptions {
  photoType: 'before' | 'after' | 'evidence' | 'completion';
}

/**
 * Processes images for task completion with worker-specific requirements
 */
export const processTaskPhoto = async (
  uri: string,
  options: TaskPhotoOptions
): Promise<string> => {
  const { photoType, ...processingOptions } = options;

  // Different quality settings based on photo type
  const qualitySettings = {
    before: 0.9,      // High quality for before photos (reference)
    after: 0.9,       // High quality for after photos (verification)
    evidence: 0.8,    // Good quality for evidence photos
    completion: 0.7   // Standard quality for completion documentation
  };

  const defaultOptions: ImageProcessingOptions = {
    maxWidth: 1920,
    maxHeight: 1920,
    quality: qualitySettings[photoType] || 0.8,
    format: ImageManipulator.SaveFormat.JPEG,
  };

  return processImage(uri, { ...defaultOptions, ...processingOptions });
};

/**
 * Compresses and optimizes an image, removing EXIF data for privacy
 */
export const processImage = async (
  uri: string,
  options: ImageProcessingOptions = {}
): Promise<string> => {
  const {
    maxWidth = 1920,
    maxHeight = 1920,
    quality = APP_CONFIG.IMAGE_QUALITY,
    format = ImageManipulator.SaveFormat.JPEG,
  } = options;

  try {
    // Get image info to determine if resizing is needed
    const imageInfo = await ImageManipulator.manipulateAsync(uri, [], {
      format: ImageManipulator.SaveFormat.JPEG,
    });

    const actions: ImageManipulator.Action[] = [];

    // Resize if image is too large
    if (imageInfo.width > maxWidth || imageInfo.height > maxHeight) {
      const aspectRatio = imageInfo.width / imageInfo.height;

      let newWidth = maxWidth;
      let newHeight = maxHeight;

      if (aspectRatio > 1) {
        // Landscape
        newHeight = maxWidth / aspectRatio;
      } else {
        // Portrait
        newWidth = maxHeight * aspectRatio;
      }

      actions.push({
        resize: {
          width: Math.round(newWidth),
          height: Math.round(newHeight),
        },
      });
    }

    // Process the image
    const result = await ImageManipulator.manipulateAsync(uri, actions, {
      compress: quality,
      format,
      base64: false,
    });

    return result.uri;
  } catch (error) {
    console.error("Error processing image:", error);
    throw new Error("Failed to process image");
  }
};

/**
 * Processes multiple images in parallel
 */
export const processImages = async (
  uris: string[],
  options: ImageProcessingOptions = {}
): Promise<string[]> => {
  try {
    const processedImages = await Promise.all(
      uris.map((uri) => processImage(uri, options))
    );
    return processedImages;
  } catch (error) {
    console.error("Error processing images:", error);
    throw new Error("Failed to process images");
  }
};

/**
 * Processes multiple task photos with different types
 */
export const processTaskPhotos = async (
  photos: Array<{ uri: string; type: TaskPhotoOptions['photoType'] }>,
  options: Partial<TaskPhotoOptions> = {}
): Promise<string[]> => {
  try {
    const processedPhotos = await Promise.all(
      photos.map((photo) =>
        processTaskPhoto(photo.uri, { ...options, photoType: photo.type })
      )
    );
    return processedPhotos;
  } catch (error) {
    console.error("Error processing task photos:", error);
    throw new Error("Failed to process task photos");
  }
};

/**
 * Validates task photo requirements
 */
export const validateTaskPhotos = (
  photos: Array<{ uri: string; type: string }>,
  taskType: 'completion' | 'rejection'
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (taskType === 'completion') {
    // Completion requires at least before and after photos
    const hasBefore = photos.some(p => p.type === 'before');
    const hasAfter = photos.some(p => p.type === 'after');

    if (!hasBefore) errors.push("At least one 'before' photo is required");
    if (!hasAfter) errors.push("At least one 'after' photo is required");
    if (photos.length < 2) errors.push("At least 2 photos are required for task completion");
    if (photos.length > 10) errors.push("Maximum 10 photos allowed for task completion");
  } else if (taskType === 'rejection') {
    // Rejection requires at least one evidence photo
    if (photos.length === 0) errors.push("At least one photo is required for task rejection");
    if (photos.length > 5) errors.push("Maximum 5 photos allowed for task rejection");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates image file size
 */
export const validateImageSize = (uri: string): Promise<boolean> => {
  return new Promise((resolve) => {
    // This is a simplified validation - in a real app you might want to
    // fetch the file size from the URI or use a more sophisticated method
    resolve(true);
  });
};

/**
 * Gets image dimensions
 */
export const getImageDimensions = async (
  uri: string
): Promise<{ width: number; height: number }> => {
  try {
    const result = await ImageManipulator.manipulateAsync(uri, [], {
      format: ImageManipulator.SaveFormat.JPEG,
    });
    return { width: result.width, height: result.height };
  } catch (error) {
    console.error("Error getting image dimensions:", error);
    throw new Error("Failed to get image dimensions");
  }
};

/**
 * Creates a thumbnail from an image
 */
export const createThumbnail = async (
  uri: string,
  size: number = 200
): Promise<string> => {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: size, height: size } }],
      {
        compress: 0.7,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: false,
      }
    );
    return result.uri;
  } catch (error) {
    console.error("Error creating thumbnail:", error);
    throw new Error("Failed to create thumbnail");
  }
};

/**
 * Estimates the file size of an image (rough approximation)
 */
export const estimateImageSize = (
  width: number,
  height: number,
  quality: number = 0.8
): number => {
  // Rough estimation: JPEG compression typically results in 1-3 bytes per pixel
  // depending on quality and content complexity
  const pixelCount = width * height;
  const bytesPerPixel = quality * 2.5; // Rough approximation
  return Math.round(pixelCount * bytesPerPixel);
};

/**
 * Checks if image processing is needed based on size constraints
 */
export const needsProcessing = async (
  uri: string,
  maxWidth: number = 1920,
  maxHeight: number = 1920
): Promise<boolean> => {
  try {
    const dimensions = await getImageDimensions(uri);
    return dimensions.width > maxWidth || dimensions.height > maxHeight;
  } catch (error) {
    console.error("Error checking if processing needed:", error);
    return true; // Process by default if we can't determine
  }
};
