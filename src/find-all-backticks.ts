import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/found_string_7.txt', 'utf8');
  console.log('File size:', content.length);

  // Search for different escape forms of backticks:
  const escapeForms = [
    '`',
    '\\`',
    '\\u0060',
    '\\\\u0060',
    '\\"',
    '\\n',
    'import',
    'const',
    'export'
  ];

  for (const form of escapeForms) {
    let count = 0;
    let idx = 0;
    while ((idx = content.indexOf(form, idx)) !== -1) {
      count++;
      idx += form.length;
    }
    console.log(`Occurrence of "${form}": ${count}`);
  }

  // Let's print out text around some backticks or imports if found
  let idx = 0;
  let count = 0;
  while ((idx = content.indexOf('import', idx)) !== -1) {
    count++;
    if (count <= 3) {
      console.log(`Occurrence #${count} of "import" around index ${idx}:`);
      console.log(content.substring(Math.max(0, idx - 100), Math.min(content.length, idx + 400)));
      console.log('------------------------------------\n');
    }
    idx += 6;
  }
}

main();
