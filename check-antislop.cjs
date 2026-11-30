// Antislop check - basic style and content validation
const fs = require('fs');
const path = require('path');

const bannedWords = [
  'elevate', 'seamless', 'unlock', 'revolutionize', 'crafted with passion',
  'in today\'s world', 'cutting-edge', 'game-changer', 'next-level',
  'innovative', 'disruptive', 'synergy', 'paradigm', 'holistic'
];

const bannedColors = [
  'gold', '#ffd700', '#ffc107', '#ffb300',
  'purple', '#800080', '#9c27b0', '#673ab7',
  'neon', '#00ff00', '#ff00ff', '#00ffff'
];

function checkFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const issues = [];
  
  // Check for banned words
  bannedWords.forEach(word => {
    const regex = new RegExp(word, 'gi');
    const matches = content.match(regex);
    if (matches) {
      issues.push(`Banned word "${word}" found ${matches.length} time(s)`);
    }
  });
  
  // Check for banned colors
  bannedColors.forEach(color => {
    const regex = new RegExp(color, 'gi');
    const matches = content.match(regex);
    if (matches) {
      issues.push(`Banned color "${color}" found ${matches.length} time(s)`);
    }
  });
  
  // Check for lorem ipsum
  if (/lorem ipsum/gi.test(content)) {
    issues.push('Lorem ipsum placeholder text found');
  }
  
  // Check for fake testimonials
  if (/testimonial/gi.test(content)) {
    issues.push('Testimonial reference found');
  }
  
  return issues;
}

const filesToCheck = [
  'src/App.tsx',
  'src/styles.css',
  'src/three/KronosCrown.tsx',
  'index.html'
];

let totalIssues = 0;
filesToCheck.forEach(file => {
  const fullPath = path.join('/home/D/Kronos', file);
  if (fs.existsSync(fullPath)) {
    const issues = checkFile(fullPath);
    if (issues.length > 0) {
      console.log(`\n${file}:`);
      issues.forEach(issue => console.log(`  ⚠ ${issue}`));
      totalIssues += issues.length;
    } else {
      console.log(`✓ ${file} - clean`);
    }
  }
});

console.log(`\n=== Total issues: ${totalIssues} ===`);
if (totalIssues === 0) {
  console.log('✓ Antislop check PASSED');
} else {
  console.log('✗ Antislop check FAILED');
  process.exit(1);
}
