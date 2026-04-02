# 📸 Bulk Image Resizer (Electron Edition)

A high-performance, aesthetically pleasing bulk image resizing desktop application built with [Electron](https://www.electronjs.org/) and [Sharp](https://sharp.pixelplumbing.com/). This is the enhanced JavaScript port of our underlying Python utility, leveraging modern asynchronous IO and highly optimized native image processing bindings.

## Features

- **🚀 Ultra-Fast Processing**: Powered by `sharp` under the hood. Experience significantly faster resizing operations compared to traditional GUI utilities.
- **Modern UI/UX**: Sleek, fully responsive dark-mode interface with intuitive interactions featuring a pure CSS glassmorphic aesthetic.
- **Drag-And-Drop Utility**: Seamlessly drag multiple files directly into the UI.
- **Smart Aspect Ratio Handling**: Define a Maximum Dimension threshold, and it scales your images down symmetrically.
- **Flexible Exporters**: Choose specifically between outputs:
  - `JPEG`
  - `PNG`
  - `WEBP`
- Quality adjustments are tunable natively via an interactive slider directly on the UI panel.

## Prerequisites

- [Node.js](https://nodejs.org/) (v16.0 or higher is recommended)
- `npm` (which comes with Node.js)

## Development Setup

1. **Clone the Directory**
   Ensure you are inside the `electron` directory of the application workspace.

2. **Install Dependencies**
   Pull down the required Node libraries, `sharp`, and `electron-builder`.
   ```bash
   npm install
   ```

3. **Start the Development Server**
   Start the application directly from source.
   ```bash
   npm start
   ```

## Building Executables

You can easily package the software into a standalone installer or portable `.exe` for Windows.

```bash
npm run build
```

Once the `electron-builder` completes its pack sequence, you will find your executables comfortably exported to the newly created `dist/` folder right inside this directory:
- `Bulk Image Resizer Setup X.X.X.exe` (The Installer)
- `Bulk Image Resizer X.X.X.exe` (The Portable App)

## Architecture Outline
- **`main.js`**: Core native OS interface handler binding IPC (Inter-Process Communication).
- **`preload.js`**: Contextual bridge connecting Chromium sandboxing logic safely safely with Node native modules (`window.api`).
- **`processor.js`**: The `sharp` integration pipeline responsible for formatting routines.
- **`renderer.js` / `style.css`**: Pure DOM vanilla integrations and rich custom CSS stylings handling UX flow.
