// services/ImageService.ts
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';

export class ImageService {
  static async uploadCompletionImage(
    workerId: string, 
    reportId: string,         // Changed from issueId to reportId
    imageUri: string, 
    imageIndex: number
  ): Promise<string> {
    try {
      // Convert image URI to blob
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      // Create storage reference
      const timestamp = Date.now();
      const filename = `completion-images/${workerId}/${reportId}/image_${imageIndex}_${timestamp}.jpg`;
      const storageRef = ref(storage, filename);
      
      // Upload image
      await uploadBytes(storageRef, blob);
      
      // Get download URL
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
      
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }
  
  static async uploadMultipleImages(
    workerId: string,
    reportId: string,        // Changed from issueId to reportId
    imageUris: string[]
  ): Promise<string[]> {
    const uploadPromises = imageUris.map((uri, index) => 
      this.uploadCompletionImage(workerId, reportId, uri, index)
    );
    
    return Promise.all(uploadPromises);
  }
}
