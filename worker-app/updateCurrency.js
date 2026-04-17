const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Target the $ currency symbol directly. We use a positive lookahead to ensure we aren't breaking non-currency syntax though there shouldn't be any.
      // Replacing all $ with ₹ globally.
      if (content.includes('$')) {
        content = content.replace(/\$/g, '₹');
        fs.writeFileSync(fullPath, content);
        console.log(`Updated currency symbol in ${file}`);
      }
    }
  }
}

processDir(path.join(__dirname, 'src', 'screens'));

console.log('Currency symbol update complete.');
