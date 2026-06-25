import fs from 'fs';

async function main() {
  const url = 'https://share.gemini.google/WnKM7o6z5zWC';
  console.log(`Fetching ${url}...`);
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const text = await response.text();
    fs.writeFileSync('src/temp_output.txt', text);
    console.log('Successfully wrote to src/temp_output.txt. File size:', text.length);
  } catch (error: any) {
    console.error('Error fetching URL:', error.message);
  }
}

main();
