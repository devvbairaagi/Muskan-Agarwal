import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/temp_output.txt', 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    if (line.includes('import') || line.includes('App') || line.includes('export')) {
      console.log(`Line ${idx + 1} (length: ${line.length}):`);
      // print first 500 characters
      console.log(line.substring(0, 500));
      console.log('====================================\n');
    }
  });
}

main();
