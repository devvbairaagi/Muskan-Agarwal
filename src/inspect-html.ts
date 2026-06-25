import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/temp_output.txt', 'utf8');
  console.log('Total content length:', content.length);

  // Search for occurrence of some strings
  const searchTerms = ['import', 'react', 'export', 'const', 'function', 'class', 'App', 'WnKM7o6z5zWC'];
  for (const term of searchTerms) {
    const count = (content.match(new RegExp(term, 'gi')) || []).length;
    console.log(`Term "${term}" occurs ${count} times.`);
  }

  // Let's print out lines that contain "WnKM7o6z5zWC" to see where the ID is referenced
  const lines = content.split('\n');
  console.log('Total lines:', lines.length);
  lines.forEach((line, idx) => {
    if (line.includes('WnKM7o6z5zWC')) {
      console.log(`Line ${idx + 1} (length: ${line.length}):`, line.substring(0, 300) + '...');
    }
  });
}

main();
