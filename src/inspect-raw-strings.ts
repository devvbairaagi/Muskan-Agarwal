import fs from 'fs';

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
        if (currentString.length > 500) {
          stringsFound.push(currentString);
        }
        inString = false;
        currentString = '';
      } else {
        inString = true;
      }
      continue;
    }

    if (inString) {
      currentString += char;
    }
  }

  console.log(`Found ${stringsFound.length} raw strings.`);
  stringsFound.forEach((raw, i) => {
    const dec = unescapeJS(raw);
    console.log(`\nString #${i+1} (length: ${dec.length}):`);
    console.log(dec.substring(0, 400));
    console.log('-------------------------------------------');
  });
}

main();
