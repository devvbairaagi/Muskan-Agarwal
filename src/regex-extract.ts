import fs from 'fs';

// Helper to unescape JSON string characters
function unescapeJS(str: string): string {
  return str
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, '\\')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\b/g, '\b')
    .replace(/\\f/g, '\f')
    .replace(/\\u([0-9a-fA-F]{4})/g, (match, grp) => {
      return String.fromCharCode(parseInt(grp, 16));
    });
}

function main() {
  const content = fs.readFileSync('src/found_string_7.txt', 'utf8');
  console.log('Searching for large string literals in text of size:', content.length);

  // We want to match JSON-escaped strings: "([^"\\]|\\.)*"
  // Let's write a parser that manually scans for double quotes and handles escapes.
  // This is faster and won't exceed regex execution limits on huge files.
  
  let inString = false;
  let currentString = '';
  let escapeNext = false;
  const stringsFound: string[] = [];

  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (escapeNext) {
      currentString += char;
      escapeNext = false;
      continue;
    }

    if (char === '\\') {
      if (inString) {
        currentString += char;
        escapeNext = true;
      }
      continue;
    }

    if (char === '"') {
      if (inString) {
        // End of string
        if (currentString.length > 500) {
          stringsFound.push(currentString);
        }
        inString = false;
        currentString = '';
      } else {
        // Start of string
        inString = true;
      }
      continue;
    }

    if (inString) {
      currentString += char;
    }
  }

  console.log(`Found ${stringsFound.length} raw string literals longer than 500 characters.`);

  let codeBlockCount = 0;
  stringsFound.forEach((rawStr, index) => {
    const unescaped = unescapeJS(rawStr);
    
    // Check if it contains code keywords or backticks:
    if (
      unescaped.includes('import ') ||
      unescaped.includes('const ') ||
      unescaped.includes('React') ||
      unescaped.includes('export default') ||
      unescaped.includes('```') ||
      unescaped.includes('className')
    ) {
      codeBlockCount++;
      console.log(`\n=============================================`);
      console.log(`Code Candidate #${codeBlockCount} (Raw length: ${rawStr.length}, Unescaped length: ${unescaped.length}):`);
      console.log(`First 500 chars:`);
      console.log(unescaped.substring(0, 500));
      console.log(`---------------------------------------------`);
      fs.writeFileSync(`src/extracted_candidate_${codeBlockCount}.txt`, unescaped);
      console.log(`Saved candidate to src/extracted_candidate_${codeBlockCount}.txt`);
    }
  });
}

main();
