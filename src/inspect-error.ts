import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/temp_output.txt', 'utf8');
  console.log('First 2000 characters:');
  console.log(content.substring(0, 2000));
}

main();
