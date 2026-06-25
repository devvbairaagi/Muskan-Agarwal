import fs from 'fs';

function findStringsInArray(val: any, path: string = ''): { path: string; value: string }[] {
  const results: { path: string; value: string }[] = [];
  if (typeof val === 'string') {
    if (
      val.includes('import ') ||
      val.includes('export ') ||
      val.includes('const ') ||
      val.includes('function ') ||
      val.includes('React') ||
      val.includes('class=') ||
      val.includes('className=') ||
      val.includes('<html>') ||
      val.includes('<!DOCTYPE') ||
      val.includes('css') ||
      val.length > 200
    ) {
      results.push({ path, value: val });
    }
  } else if (Array.isArray(val)) {
    val.forEach((item, index) => {
      results.push(...findStringsInArray(item, `${path}[${index}]`));
    });
  } else if (val && typeof val === 'object') {
    for (const key of Object.keys(val)) {
      try {
        results.push(...findStringsInArray(val[key], `${path}.${key}`));
      } catch (e) {}
    }
  }
  return results;
}

function main() {
  let content = fs.readFileSync('src/found_string_7.txt', 'utf8');
  console.log('Original string 7 length:', content.length);

  // If it starts with "%.@.", strip it
  if (content.startsWith('%.@.')) {
    content = content.substring(5);
  }

  // Parse as JSON array
  let data: any;
  try {
    data = JSON.parse(content);
    console.log('Successfully parsed string 7 as JSON array!');
  } catch (e: any) {
    console.error('Failed to parse string 7 as JSON:', e.message);
    // Let's write a simple regex to find any code blocks or backticks inside the raw text
    return;
  }

  // Find all code strings in this array
  const found = findStringsInArray(data);
  console.log(`Found ${found.length} results in parsed array:`);

  found.forEach((item, idx) => {
    console.log(`\n--------------------------------------------`);
    console.log(`Array Result #${idx + 1} at path: ${item.path} (length: ${item.value.length})`);
    console.log(`First 200 chars:`);
    console.log(item.value.substring(0, 200));
    fs.writeFileSync(`src/array_extracted_${idx + 1}.txt`, item.value);
  });
}

main();
