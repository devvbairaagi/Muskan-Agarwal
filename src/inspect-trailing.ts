import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/found_string_7.txt', 'utf8');
  console.log('File size:', content.length);
  console.log('Last 100 characters:');
  console.log(content.substring(content.length - 100));
}

main();
