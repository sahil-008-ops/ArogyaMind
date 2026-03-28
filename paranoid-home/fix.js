const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else { 
      results.push(file);
    }
  });
  return results;
}

const files = [...walk('app'), ...walk('components'), ...walk('lib')].filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));

for (const f of files) {
  let content = fs.readFileSync(f, 'utf8');
  let original = content;
  
  // Replace \` with `
  content = content.split("\\\`").join("\`");
  
  // Replace \${ with ${
  content = content.split("\\\${").join("\${");
  
  // Replace \\n with \n (if appropriate, wait, \\n in a string is literally \n, but in template it's just \n in source code. 
  // Actually, let's just fix the backticks and curlies first.
  content = content.split("\\\\n").join("\\n");
  
  if (original !== content) {
    fs.writeFileSync(f, content);
    console.log("Fixed " + f);
  }
}
