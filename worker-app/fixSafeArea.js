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
      
      // Extract SafeAreaView from react-native
      if (content.includes('SafeAreaView') && content.match(/import\s+{([^}]*)}\s+from\s+['"]react-native['"]/)) {
        content = content.replace(/import\s+{([^}]*)}\s+from\s+['"]react-native['"]/, (match, p1) => {
          const imports = p1.split(',').map(s => s.trim()).filter(s => s !== 'SafeAreaView' && s !== '');
          return `import { ${imports.join(', ')} } from 'react-native'`;
        });
        
        if (!content.includes('react-native-safe-area-context')) {
          content = "import { SafeAreaView } from 'react-native-safe-area-context';\n" + content;
        }
      }
      
      // Add 16px padding top to header and scroll styles
      content = content.replace(/header:\s*{([^}]+)}/, (match, p1) => {
        if (!p1.includes('paddingTop')) return `header: { paddingTop: 16, ${p1} }`;
        return match;
      });
      content = content.replace(/scroll:\s*{([^}]+)}/, (match, p1) => {
        if (!p1.includes('paddingTop')) return `scroll: { paddingTop: 16, ${p1} }`;
        return match;
      });
      content = content.replace(/container:\s*{\s*flex:\s*1,\s*backgroundColor:\s*['"]((?:#[0-9A-Fa-f]{3,6})|(?:rgba?\([^)]+\))|(?:[a-zA-Z]+))['"]\s*}/, (match, p1) => {
          return match;
      });

      // Provide top padding default if no header exists (e.g. settings)
      // Actually safe area context adds the status bar height, so 16px padding is extra padding.

      // Fix Lucide icon names just in case
      content = content.replace(/CircleHelp/g, 'HelpCircle');

      fs.writeFileSync(fullPath, content);
      console.log(`Processed ${file}`);
    }
  }
}

processDir(path.join(__dirname, 'src/screens'));

// Fix App.js safely
let appJs = fs.readFileSync(path.join(__dirname, 'App.js'), 'utf8');
if (!appJs.includes('SafeAreaProvider')) {
  appJs = "import { SafeAreaProvider } from 'react-native-safe-area-context';\n" + appJs;
  appJs = appJs.replace('<AuthProvider>', '<SafeAreaProvider>\n    <AuthProvider>');
  appJs = appJs.replace('</AuthProvider>', '</AuthProvider>\n    </SafeAreaProvider>');
  fs.writeFileSync(path.join(__dirname, 'App.js'), appJs);
  console.log('Processed App.js');
}

// Fix AppNavigator.js
let appNav = fs.readFileSync(path.join(__dirname, 'src/navigation/AppNavigator.js'), 'utf8');
fs.writeFileSync(path.join(__dirname, 'src/navigation/AppNavigator.js'), appNav);
