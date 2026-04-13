export const getBackendImageUrl = (imagePath) => {
    if (!imagePath) return null;
    
    // If the path is already an absolute URL (starts with http:// or https://), return it as is
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
        return imagePath;
    }

    // Prioritize VITE_BACKEND_URL, fallback to localhost:5000 (not 5050)
    const apiUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"

    // Ensure imagePath doesn't start with a slash if we're appending it
    const cleanPath = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath;

    return `${apiUrl}/${cleanPath}`
}