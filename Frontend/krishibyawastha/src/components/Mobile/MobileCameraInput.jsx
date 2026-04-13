import React from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Camera as CameraIcon, Image as ImageIcon } from 'lucide-react';
import { Capacitor } from '@capacitor/core';

const MobileCameraInput = ({ onImageCaptured }) => {
    // Only render on native platforms (iOS/Android)
    if (!Capacitor.isNativePlatform()) return null;

    const takePhoto = async () => {
        try {
            const image = await Camera.getPhoto({
                quality: 80,
                allowEditing: false,
                resultType: CameraResultType.Uri,
                source: CameraSource.Camera // Take photo directly
            });

            if (image.webPath) {
                // Convert to File object for consistency with existing form logic
                const response = await fetch(image.webPath);
                const blob = await response.blob();
                const file = new File([blob], `photo_${Date.now()}.jpg`, { type: 'image/jpeg' });

                onImageCaptured([file]); // Pass as array to match existing handler
            }
        } catch (error) {
            console.error('Camera error:', error);
            // User cancelled or permission denied
        }
    };

    const pickFromGallery = async () => {
        try {
            const image = await Camera.getPhoto({
                quality: 80,
                allowEditing: false,
                resultType: CameraResultType.Uri,
                source: CameraSource.Photos // Open gallery
            });

            if (image.webPath) {
                const response = await fetch(image.webPath);
                const blob = await response.blob();
                const file = new File([blob], `gallery_${Date.now()}.jpg`, { type: 'image/jpeg' });

                onImageCaptured([file]);
            }
        } catch (error) {
            console.error('Gallery error:', error);
        }
    };

    return (
        <div className="flex gap-2 mb-3">
            <button
                type="button"
                onClick={takePhoto}
                className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-xl active:scale-95 transition-transform"
            >
                <CameraIcon className="w-5 h-5" />
                <span>Take Photo</span>
            </button>
            <button
                type="button"
                onClick={pickFromGallery}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl active:scale-95 transition-transform"
            >
                <ImageIcon className="w-5 h-5" />
                <span>Gallery</span>
            </button>
        </div>
    );
};

export default MobileCameraInput;
