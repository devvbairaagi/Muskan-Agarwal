import fs from 'fs';

function main() {
  const scriptText = fs.readFileSync('src/script_1.js', 'utf8');
  console.log('Script length:', scriptText.length);

  // Look for double-escaped or single-escaped backticks
  // Let's search for block strings or unicode-encoded code.
  // We can search for patterns of common React imports:
  // e.g. "import", "useState", "lucide-react"
  
  // Let's decode unicode escapes first
  let decoded = scriptText.replace(/\\u([0-9a-fA-F]{4})/g, (match, grp) => {
    return String.fromCharCode(parseInt(grp, 16));
  });

  // Also replace escaped characters like \n, \t, \"
  // But wait, if we do a naive replace of \n, it might disrupt JSON parsing.
  // Let's try to search for code blocks by looking for markdown triple-backticks in the decoded text.
  const mdCodeBlockRegex = /```(typescript|tsx|javascript|js|css|html)?([\s\S]*?)```/g;
  let match;
  let count = 0;
  while ((match = mdCodeBlockRegex.exec(decoded)) !== null) {
    count++;
    const lang = match[1] || 'unknown';
    const code = match[2];
    console.log(`Found Code Block #${count} (${lang}) - length: ${code.length}`);
    fs.writeFileSync(`src/extracted_block_${count}.${lang === 'tsx' || lang === 'typescript' ? 'tsx' : lang === 'css' ? 'css' : 'txt'}`, code);
    console.log(code.substring(0, 400) + '...\n');
  }

  // If no markdown blocks, let's look for common React/HTML structures directly:
  if (count === 0) {
    console.log('No direct markdown backticks found. Searching for react structures...');
    // Let's try to search for the word 'import' and 'export default' inside decoded text
    const importIndices: number[] = [];
    let idx = decoded.indexOf('import ');
    while (idx !== -1) {
      importIndices.push(idx);
      idx = decoded.indexOf('import ', idx + 1);
    }
    console.log(`Found 'import ' at indices:`, importIndices.slice(0, 10));

    // Let's print out some text around 'import ' to see if it is code:
    for (const start of importIndices.slice(0, 5)) {
      console.log('--- Context at index', start, '---');
      console.log(decoded.substring(start, start + 1000));
    }
  }
}

main();
