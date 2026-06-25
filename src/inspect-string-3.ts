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

  // Write string #3 (index 2)
  if (stringsFound[2]) {
    const dec = unescapeJS(stringsFound[2]);
    fs.writeFileSync('src/string_3_full.txt', dec);
    console.log('Wrote String #3 full content to src/string_3_full.txt');
    console.log('First 2000 characters:');
    console.log(dec.substring(0, 2000));
    console.log('Last 2000 characters:');
    console.log(dec.substring(dec.length - 2000));
  } else {
    console.log('String 3 not found.');
  }
}

main();
