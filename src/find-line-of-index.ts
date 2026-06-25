import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/temp_output.txt', 'utf8');
  console.log('Total content length:', content.length);

  // Find occurrences of AF_initDataCallback and dump the surrounding 5000 chars
  let idx = 0;
  while ((idx = content.indexOf('AF_initDataCallback', idx)) !== -1) {
    console.log(`Found 'AF_initDataCallback' at index: ${idx}`);
    const chunk = content.substring(idx - 100, idx + 8000);
    console.log('--- SURROUNDING CHUNK ---');
    console.log(chunk);
    console.log('-------------------------\n');
    idx += 20;
  }
}

main();
