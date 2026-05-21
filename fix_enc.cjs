const fs = require('fs');
let content = fs.readFileSync('index.html', 'utf16le');
if (content.includes('<!DOCTYPE html>')) {
  fs.writeFileSync('index.html', content, 'utf8');
  console.log('Converted from UTF-16LE');
} else {
  content = fs.readFileSync('index.html', 'utf8');
  content = content.replace(/\0/g, ''); // Remove null bytes if any
  fs.writeFileSync('index.html', content, 'utf8');
  console.log('Cleaned UTF-8');
}
