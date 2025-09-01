import { processImage, processImages } from "../utils/imageUtils";

// Mock expo-image-manipulator
jest.mock("expo-image-manipulator", () => ({
  manipulateAsync: jest.fn().mockResolvedValue({
    uri: "processed-image-uri",
    width: 1920,
    height: 1080,
  }),
  SaveFormat: {
    JPEG: "jpeg",
  },
}));

describe("Camera Integration", () => {
  describe("Image Processing", () => {
    it("should process a single image", async () => {
      const originalUri = "original-image-uri";
      const processedUri = await processImage(originalUri);

      expect(processedUri).toBe("processed-image-uri");
    });

    it("should process multiple images", async () => {
      const originalUris = ["uri1", "uri2", "uri3"];
      const processedUris = await processImages(originalUris);

      expect(processedUris).toHaveLength(3);
      expect(processedUris).toEqual([
        "processed-image-uri",
        "processed-image-uri",
        "processed-image-uri",
      ]);
    });

    it("should handle processing errors gracefully", async () => {
      const { manipulateAsync } = require("expo-image-manipulator");
      manipulateAsync.mockRejectedValueOnce(new Error("Processing failed"));

      await expect(processImage("invalid-uri")).rejects.toThrow(
        "Failed to process image"
      );
    });
  });

  describe("Camera Store", () => {
    it("should manage captured image state", () => {
      const { useCameraStore } = require("../stores/cameraStore");
      const store = useCameraStore.getState();

      expect(store.capturedImage).toBeNull();

      store.setCapturedImage("test-image-uri");
      expect(useCameraStore.getState().capturedImage).toBe("test-image-uri");

      store.setCapturedImage(null);
      expect(useCameraStore.getState().capturedImage).toBeNull();
    });
  });
});
