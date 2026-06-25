import fs from 'fs';

// Helper to search recursively through nested objects/arrays for strings containing source code
function findStrings(val: any, path: string = ''): { path: string; value: string }[] {
  const results: { path: string; value: string }[] = [];
  if (typeof val === 'string') {
    // Check if the string looks like code or long markdown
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
      val.length > 500
    ) {
      results.push({ path, value: val });
    }
  } else if (Array.isArray(val)) {
    val.forEach((item, index) => {
      results.push(...findStrings(item, `${path}[${index}]`));
    });
  } else if (val && typeof val === 'object') {
    for (const key of Object.keys(val)) {
      try {
        results.push(...findStrings(val[key], `${path}.${key}`));
      } catch (e) {}
    }
  }
  return results;
}

function main() {
  const scriptText = fs.readFileSync('src/script_1.js', 'utf8');
  console.log('Script 1 length:', scriptText.length);

  // The script text is usually window.WIZ_global_data = { ... }; or similar.
  // Let's try to extract the JSON part.
  // We can look for the first '{' and the last '}'
  const startIdx = scriptText.indexOf('{');
  const endIdx = scriptText.lastIndexOf('}');
  if (startIdx === -1 || endIdx === -1) {
    console.error('Could not find JS object boundaries.');
    return;
  }

  const jsonStr = scriptText.substring(startIdx, endIdx + 1);
  console.log('Extracted JSON/object string length:', jsonStr.length);

  // Let's try to parse it. It might be standard JSON or a JS object literal.
  // Since we're in a secure Node runner, we can safely parse it using dynamic evaluation or JSON.parse.
  // Let's first try standard JSON.parse:
  let data: any;
  try {
    data = JSON.parse(jsonStr);
    console.log('Successfully parsed as JSON!');
  } catch (e: any) {
    console.log('JSON.parse failed, trying eval-based parsing... Error:', e.message);
    try {
      // Create a function that returns the object
      const fn = new Function(`return (${jsonStr})`);
      data = fn();
      console.log('Successfully evaluated JS object literal!');
    } catch (e2: any) {
      console.error('Evaluation failed too:', e2.message);
      // Fallback: search for substrings using regex/indexOf in the decoded string
      return;
    }
  }

  // Now, let's recursively search the parsed data for any long code-like strings!
  const codeStrings = findStrings(data);
  console.log(`Found ${codeStrings.length} potential code/markdown strings:`);
  
  codeStrings.forEach((item, idx) => {
    console.log(`\n=============================================`);
    console.log(`Result #${idx + 1} at path: ${item.path} (length: ${item.value.length})`);
    console.log(`First 300 chars:`);
    console.log(item.value.substring(0, 300));
    console.log(`---------------------------------------------`);
    // Write each found string to a file for investigation
    fs.writeFileSync(`src/found_string_${idx + 1}.txt`, item.value);
  });
}

main();
