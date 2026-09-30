export async function compressImage(file: File, options?: { maxWidth?: number; maxHeight?: number; quality?: number }): Promise<File> {
    const { maxWidth = 1600, maxHeight = 1600, quality = 0.8 } = options || {};

    // Skip if not an image
    if (!file.type.startsWith("image/")) {
        return file;
    }

    // Skip SVG and GIF to prevent breaking them
    if (file.type === "image/svg+xml" || file.type === "image/gif") {
        return file;
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Không thể đọc file ảnh"));
        reader.onload = (e) => {
            const img = new Image();
            img.onerror = () => reject(new Error("Không thể tải ảnh để nén"));
            img.onload = () => {
                let { width, height } = img;

                // Calculate new dimensions respecting the aspect ratio
                if (width > maxWidth || height > maxHeight) {
                    const ratio = Math.min(maxWidth / width, maxHeight / height);
                    width = Math.round(width * ratio);
                    height = Math.round(height * ratio);
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    return resolve(file); // fallback to original file if canvas not supported
                }

                // Draw image on canvas
                ctx.drawImage(img, 0, 0, width, height);

                // Convert canvas back to Blob -> File
                canvas.toBlob(
                    (blob) => {
                        if (!blob) return resolve(file);

                        // Force .jpg extension for the output to match image/jpeg
                        const newName = file.name.replace(/\.[^/.]+$/, "") + ".jpg";

                        resolve(
                            new File([blob], newName, {
                                type: "image/jpeg",
                                lastModified: Date.now(),
                            })
                        );
                    },
                    "image/jpeg", // Always compress to JPG for optimal size
                    quality
                );
            };

            img.src = e.target?.result as string;
        };
        reader.readAsDataURL(file);
    });
}
