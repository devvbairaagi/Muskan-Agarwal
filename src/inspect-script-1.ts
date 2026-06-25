import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/script_1.js', 'utf8');
  console.log('Script 1 length:', content.length);

  // Search for AF_initDataCallback calls or ds: keys or arrays:
  // Usually, they look like: AF_initDataCallback({key: 'ds:1', hash: '...', data: [...]});
  // Or they might contain "cfb2h" or "e6875779-d21e-4df5-b9a2-21bee9de054f"
  
  const searchTerms = [
    'AF_initDataCallback',
    'ds:',
    'fb6424123f65',
    'e6875779',
    'skid',
    '["ds:',
    'cfb2h',
    'import',
    'const'
  ];

  for (const term of searchTerms) {
    const idx = content.indexOf(term);
    if (idx !== -1) {
      console.log(`Found term "${term}" at index ${idx}`);
      console.log(content.substring(idx, idx + 1000));
      console.log('-------------------------------------\n');
    } else {
      console.log(`Term "${term}" not found.`);
    }
  }

  // Let's write a simple regex to match any AF_initDataCallback call in this script
  // e.g. AF_initDataCallback({ ... })
  const regex = /AF_initDataCallback\s*\(\s*\{([\s\S]*?)\}\s*\)/g;
  let match;
  let count = 0;
  while ((match = regex.exec(content)) !== null) {
    count++;
    console.log(`Match #${count}:`);
    console.log(match[0].substring(0, 500));
    console.log('=====================================\n');
  }
}

main();
