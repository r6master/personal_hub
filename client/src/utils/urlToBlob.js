export const urlToBlob =async (dataUrl) => {
    try {
        // Fetch the image data
        const response = await fetch(dataUrl);
    
        // Check if the request was successful
        if (!response.ok) {
          throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
        }
    
        // Convert the image data to Blob
        const blob = await response.blob();
        return blob;
      } catch (error) {
        console.error('Error converting image URL to Blob:', error);
        throw error;
      }

}