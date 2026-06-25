import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/temp_output.txt', 'utf8');
  console.log('File size:', content.length);

  const scriptRegex = /<script([^>]*)>([\s\S]*?)<\/script>/g;
  let match;
  let count = 0;
  while ((match = scriptRegex.exec(content)) !== null) {
    count++;
    const attrs = match[1];
    const body = match[2];
    console.log(`Script #${count} (attributes: "${attrs}", body length: ${body.length}):`);
    console.log(body.substring(0, 150).replace(/\n/g, ' ') + '...');
    console.log('--------------------------------------------------\n');
  }
}

main();
