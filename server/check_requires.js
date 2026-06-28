const fs = require('fs');
const path = require('path');

function checkRequires(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (file === 'node_modules' || file === '.git') continue;
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      checkRequires(fullPath);
    } else if (file.endsWith('.js')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const requires = content.matchAll(/require\(['"](\.[^'"]+)['"]\)/g);
      for (const match of requires) {
        const reqPath = match[1];
        const resolvedBase = path.resolve(path.dirname(fullPath), reqPath);
        const candidates = [resolvedBase, resolvedBase + '.js', path.join(resolvedBase, 'index.js')];
        const exists = candidates.some(c => fs.existsSync(c));
        if (!exists) {
          console.log('MISSING (case issue?):', fullPath, '->', reqPath);
        }
      }
    }
  }
}

checkRequires('.');
console.log('Scan complete.');
