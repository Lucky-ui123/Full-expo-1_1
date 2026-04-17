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
      
      let changed = false;
      // Inject paddingTop: 0 to override any 'padding: 16' shorthands in the header
      content = content.replace(/header:\s*{([^}]+)}/, (match, p1) => {
        if (!p1.includes('paddingTop')) {
          changed = true;
          return `header: { paddingTop: 0, ${p1} }`;
        }
        return match;
      });

      if (changed) {
        fs.writeFileSync(fullPath, content);
        console.log(`Explicitly removed top padding in ${file}`);
      }
    }
  }
}

processDir(path.join(__dirname, 'src', 'screens'));
processDir(path.join(__dirname, 'src', 'navigation'));

console.log('Padding zeroed out completely.');
