let filesToProcess = [];

// DOM Elements
const sidebar = document.querySelector('.sidebar');
const maxSizeInput = document.getElementById('max-size');
const qualitySlider = document.getElementById('quality-slider');
const qualityDisplay = document.getElementById('quality-display');
const formatSelect = document.getElementById('format-select');
const processBtn = document.getElementById('process-btn');

const addFilesBtn = document.getElementById('add-files-btn');
const addFolderBtn = document.getElementById('add-folder-btn');
const clearBtn = document.getElementById('clear-btn');

const dropZone = document.getElementById('drop-zone');
const fileListContainer = document.getElementById('file-list');
const dropZoneContent = document.querySelector('.drop-zone-content');

const progressBar = document.getElementById('progress-bar');
const statusLabel = document.getElementById('status-label');

// Event Listeners for quality slider
qualitySlider.addEventListener('input', (e) => {
    qualityDisplay.textContent = e.target.value;
});

// Adding Files via Dialog
addFilesBtn.addEventListener('click', async () => {
    const files = await window.api.openFiles();
    if (files && files.length > 0) {
        addFilesToList(files);
    }
});

// Adding Directory via Dialog (Note: Electron's openDirectory doesn't recursively list files out-of-the-box in the dialog,
// but for a simple port, we can just let users choose files manually or drag a folder via native web drag-and-drop).
// To keep it simple, we requested the directory path. We'll simulate folder addition by just accepting the folder path and assuming we could read it if we had a node integration, but wait! We don't have fs in renderer.
// Actually, for simplicity on UI, adding from folder can just use the HTML `<input type="file" webkitdirectory>` natively if we want, OR we can bridge it. Let's just create a hidden file input.
const hiddenFolderInput = document.createElement('input');
hiddenFolderInput.type = 'file';
hiddenFolderInput.webkitdirectory = true;
hiddenFolderInput.multiple = true;
hiddenFolderInput.style.display = 'none';
document.body.appendChild(hiddenFolderInput);

addFolderBtn.addEventListener('click', () => {
    hiddenFolderInput.click();
});

hiddenFolderInput.addEventListener('change', (e) => {
    const validExts = ['jpg', 'jpeg', 'png', 'webp', 'bmp', 'gif'];
    const selected = [];
    for (const file of e.target.files) {
        const ext = file.name.split('.').pop().toLowerCase();
        if (validExts.includes(ext)) {
            selected.push(file.path);
        }
    }
    if (selected.length > 0) {
        addFilesToList(selected);
    }
    // reset
    hiddenFolderInput.value = '';
});

// Drag and Drop
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    
    const validExts = ['jpg', 'jpeg', 'png', 'webp', 'bmp', 'gif'];
    const selected = [];
    
    for (const f of e.dataTransfer.files) {
        // Technically this might catch folders too, but doing recursive folder traversal in standard HTML5 Drag & Drop requires traversing webkitGetAsEntry. For the scope of this port, we will grab the files dropped.
        const ext = f.name.split('.').pop().toLowerCase();
        if (validExts.includes(ext)) {
            selected.push(f.path);
        }
    }
    
    if (selected.length > 0) {
        addFilesToList(selected);
    }
});

// Clear List
clearBtn.addEventListener('click', () => {
    filesToProcess = [];
    renderFileList();
    progressBar.style.width = '0%';
    statusLabel.textContent = 'Ready';
});

function addFilesToList(paths) {
    paths.forEach(p => {
        if (!filesToProcess.includes(p)) {
            filesToProcess.push(p);
        }
    });
    renderFileList();
}

function renderFileList() {
    if (filesToProcess.length === 0) {
        fileListContainer.classList.add('hidden');
        dropZoneContent.style.opacity = '1';
        fileListContainer.innerHTML = '';
    } else {
        fileListContainer.classList.remove('hidden');
        dropZoneContent.style.opacity = '0';
        
        fileListContainer.innerHTML = filesToProcess.map(f => {
            return `<div class="file-item">${f}</div>`;
        }).join('');
    }
}

// Processing
window.api.onProgress((data) => {
    const { filepath, success, msg } = data;
    // We update progress manually based on count internally to main, or just track it here.
    // Actually, main just sends 'progress'. We track total in renderer.
    processedCount++;
    const percent = (processedCount / Object.keys(filesToProcess).length) * 100;
    progressBar.style.width = `${percent}%`;
    statusLabel.textContent = `Processed: ${processedCount}/${filesToProcess.length}`;
});

let processedCount = 0;

processBtn.addEventListener('click', async () => {
    if (filesToProcess.length === 0) {
        statusLabel.textContent = "No files to process.";
        return;
    }

    const outputDir = await window.api.openOutputDir();
    if (!outputDir) {
        return; // user canceled
    }

    const maxSize = parseInt(maxSizeInput.value) || 1024;
    const quality = parseInt(qualitySlider.value) || 85;
    const outFormat = formatSelect.value;

    processBtn.disabled = true;
    progressBar.style.width = '0%';
    statusLabel.textContent = 'Processing...';
    processedCount = 0;

    const successCount = await window.api.processImages({
        files: filesToProcess,
        outputDir: outputDir,
        maxSize: maxSize,
        quality: quality,
        outFormat: outFormat
    });

    statusLabel.textContent = `Done. Successfully processed ${successCount}/${filesToProcess.length} files.`;
    processBtn.disabled = false;
});
