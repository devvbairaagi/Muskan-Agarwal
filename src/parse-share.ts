import fs from 'fs';

function main() {
  const content = fs.readFileSync('src/temp_output.txt', 'utf8');
  console.log('Content length:', content.length);

  // Look for code blocks or script tag data
  // Google's shared chat pages often have data inside dynamic script tags or direct text.
  // Let's write out some snippets to see what the page structure looks like,
  // or search for markdown code blocks (```).
  
  // Let's search for code blocks:
  const codeBlockRegex = /```([\s\S]*?)```/g;
  let match;
  let codeBlocksCount = 0;
  while ((match = codeBlockRegex.exec(content)) !== null) {
    codeBlocksCount++;
    console.log(`Code Block #${codeBlocksCount} (length: ${match[1].length}):`);
    console.log(match[1].substring(0, 300) + '...\n');
  }

  // If there are no raw code blocks, it might be inside a JSON payload (e.g. within a <script> tag).
  // Let's look for script tags that contain "AF_initDataCallback" or similar payload definitions
  const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/g;
  let scriptCount = 0;
  while ((match = scriptRegex.exec(content)) !== null) {
    scriptCount++;
    const scriptText = match[1];
    if (scriptText.includes('WnKM7o6z5zWC') || scriptText.includes('ds:') || scriptText.includes('App') || scriptText.includes('React')) {
      console.log(`Script #${scriptCount} might contain data (length: ${scriptText.length})`);
      // Write suspicious script tags to separate files to examine
      fs.writeFileSync(`src/script_${scriptCount}.js`, scriptText);
    }
  }

  // Also let's extract all visible text elements or search for tags like <pre> or code:
  const preRegex = /<pre[^>]*>([\s\S]*?)<\/pre>/g;
  let preCount = 0;
  while ((match = preRegex.exec(content)) !== null) {
    preCount++;
    console.log(`Pre #${preCount} (length: ${match[1].length}):`);
    console.log(match[1].substring(0, 300) + '...\n');
  }
}

main();
