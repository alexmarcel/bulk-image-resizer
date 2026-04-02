const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises; // to ensure dir exists

async function processImage(inputPath, outputPath, maxSize = 1024, quality = 85, outFormat = "JPEG", progressCallback = null) {
    try {
        const metadata = await sharp(inputPath).metadata();
        const width = metadata.width;
        const height = metadata.height;
        
        let newWidth = width;
        let newHeight = height;

        if (width > maxSize || height > maxSize) {
            if (width > height) {
                newWidth = maxSize;
                newHeight = Math.round((maxSize / width) * height);
            } else {
                newHeight = maxSize;
                newWidth = Math.round((maxSize / height) * width);
            }
        }

        let pipeline = sharp(inputPath);
        
        // Resize if dimensions changed
        if (newWidth !== width || newHeight !== height) {
            pipeline = pipeline.resize(newWidth, newHeight, { kernel: sharp.kernel.lanczos3 });
        }

        const formatLower = outFormat.toLowerCase();
        // apply format and quality rules
        if (formatLower === 'jpeg' || formatLower === 'jpg') {
            pipeline = pipeline.jpeg({ quality: quality });
        } else if (formatLower === 'webp') {
            pipeline = pipeline.webp({ quality: quality });
        } else if (formatLower === 'png') {
            // PNG ignores typical quality settings if you want lossless, but sharp accepts a generic quality for png as well.
            pipeline = pipeline.png({ quality: quality, compressionLevel: 9 });
        }

        await pipeline.toFile(outputPath);

        if (progressCallback) {
            progressCallback(inputPath, true, "Success");
        }
        return true;
    } catch (error) {
        if (progressCallback) {
            progressCallback(inputPath, false, error.message);
        }
        return false;
    }
}

async function processBatch(imagePaths, outputDir, maxSize = 1024, quality = 85, outFormat = "JPEG", progressCallback = null) {
    // Ensure output dir exists
    await fs.mkdir(outputDir, { recursive: true });

    const promises = imagePaths.map(async (inputPath) => {
        const stem = path.parse(inputPath).name;
        // e.g. .jpg
        const ext = outFormat.toLowerCase() === 'jpeg' ? '.jpg' : `.${outFormat.toLowerCase()}`;
        const outPath = path.join(outputDir, `${stem}_resized${ext}`);
        
        return processImage(inputPath, outPath, maxSize, quality, outFormat, progressCallback);
    });

    // Run concurrently (similar to ThreadPoolExecutor)
    // Promise.all runs all at once, which is fine for Node since Sharp handles concurrent loads gracefully,
    // though for very large lists, a p-limit or chunking approach would be safer.
    // For now we'll just run them parallel.
    return Promise.all(promises);
}

module.exports = processBatch;
