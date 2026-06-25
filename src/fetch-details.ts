import fs from 'fs';

async function main() {
  const url = 'https://share.gemini.google/WnKM7o6z5zWC';
  console.log(`Fetching ${url} and checking headers...`);
  try {
    const response = await fetch(url, {
      redirect: 'manual', // Don't auto follow redirect so we can see where it points
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    console.log('Status:', response.status);
    console.log('Status Text:', response.statusText);
    console.log('Headers:');
    response.headers.forEach((val, key) => {
      console.log(`  ${key}: ${val}`);
    });
  } catch (error: any) {
    console.error('Error:', error.message);
  }
}

main();
