import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/temp_output.txt', 'utf8');
  const lines = content.split('\n');
  console.log('Total lines:', lines.length);

  const line63 = lines[62]; // 0-indexed is 62
  console.log('Line 63 length:', line63.length);

  // Write it to line_63.txt so we can look at it or process it
  fs.writeFileSync('src/line_63.txt', line63);
  console.log('Wrote line 63 to src/line_63.txt');

  // Let's write a parser to find any JSON-looking arrays inside line 63
  // Since it's a huge line, let's find strings that look like "import " or "App"
  // Let's decode unicode escapes first
  const decoded = line63.replace(/\\u([0-9a-fA-F]{4})/g, (match, grp) => {
    return String.fromCharCode(parseInt(grp, 16));
  });

  console.log('Decoded length:', decoded.length);

  // Let's search for code-like patterns in decoded string
  // For example, finding sequences containing "react" or "lucide-react" or "const " or "function"
  // Let's list a few substrings around these terms if we find them
  const terms = ['lucide-react', 'import React', 'export default', 'createRoot', 'App'];
  for (const term of terms) {
    let idx = 0;
    let occurrences = 0;
    while ((idx = decoded.indexOf(term, idx)) !== -1) {
      occurrences++;
      if (occurrences <= 3) {
        console.log(`Found term "${term}" at index ${idx}:`);
        console.log(decoded.substring(Math.max(0, idx - 100), Math.min(decoded.length, idx + 500)));
        console.log('------------------------------------\n');
      }
      idx += term.length;
    }
    console.log(`Term "${term}" found ${occurrences} times.`);
  }
}

main();
