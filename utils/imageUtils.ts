import * as ImageManipulator from "expo-image-manipulator";
import { APP_CONFIG } from "../constants";

export interface ImageProcessingOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: ImageManipulator.SaveFormat;
}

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
