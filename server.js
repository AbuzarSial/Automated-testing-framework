/**
 * Simple HTTP Server for Testing
 * 
 * This server serves static HTML files for testing purposes.
 * Run with: node server.js
 * 
 * The server will start on http://localhost:3000
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

// MIME types
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.woff': 'application/font-woff',
  '.ttf': 'application/font-ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.otf': 'application/font-otf',
  '.wasm': 'application/wasm'
};

const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);

  // Parse URL - remove query string
  let urlPath = req.url.split('?')[0];
  
  // Determine file path
  let filePath;
  if (urlPath === '/' || urlPath === '') {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  } else {
    // Remove leading slash and add .html if no extension
    let fileName = urlPath.startsWith('/') ? urlPath.substring(1) : urlPath;
    if (!path.extname(fileName)) {
      fileName += '.html';
    }
    filePath = path.join(PUBLIC_DIR, fileName);
  }

  // Check if file exists
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/html' });
    res.end('<h1>404 - File Not Found</h1>', 'utf-8');
    return;
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  // Read file
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(500);
      res.end(`Server Error: ${error.code}`, 'utf-8');
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}/`);
  console.log(`📁 Serving files from: ${PUBLIC_DIR}`);
  console.log(`\nAvailable pages:`);
  console.log(`  - http://localhost:${PORT}/ (Homepage)`);
  console.log(`  - http://localhost:${PORT}/contact (Contact Form)`);
  console.log(`  - http://localhost:${PORT}/register (Registration Form)`);
  console.log(`\nPress Ctrl+C to stop the server\n`);
});

