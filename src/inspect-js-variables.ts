import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/temp_output.txt', 'utf8');
  console.log('Total content length:', content.length);

  // Search for typical Google initialized data strings:
  // Usually they do: cOb(..., [ ... ]) or AF_initDataCallback(...) or WIDGET_initialData = ... or ds: ...
  
  // Let's print out lines that contain "ds:" or "initData" or "cOb" or similar.
  const lines = content.split('\n');
  console.log('Total lines:', lines.length);

  // Let's search for any occurrence of "fb6424123f65" (the share ID)
  lines.forEach((line, idx) => {
    if (line.includes('fb6424123f65')) {
      console.log(`Line ${idx + 1} contains 'fb6424123f65' (length: ${line.length}):`);
      console.log(line.substring(0, 500) + '...');
    }
  });

  // Let's also look for script tags that contain "cOb" or similar patterns:
  let idx = 0;
  while ((idx = content.indexOf('AF_initDataCallback', idx)) !== -1) {
    console.log(`Found 'AF_initDataCallback' at index: ${idx}`);
    console.log(content.substring(idx, idx + 500));
    idx += 20;
  }

  // Check for window.WIDGET_initialData
  idx = 0;
  while ((idx = content.indexOf('WIDGET_initialData', idx)) !== -1) {
    console.log(`Found 'WIDGET_initialData' at index: ${idx}`);
    console.log(content.substring(idx, idx + 500));
    idx += 20;
  }
}

main();
