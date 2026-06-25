import fs from 'fs';
import path from 'path';

function main() {
  const tempFiles = [
    'src/temp_output.txt',
    'src/inspect-error.ts',
    'src/inspect-html.ts',
    'src/inspect-js-variables.ts',
    'src/inspect-line-63.ts',
    'src/inspect-raw-strings.ts',
    'src/inspect-script-1.ts',
    'src/inspect-string-3.ts',
    'src/inspect-trailing.ts',
    'src/line_63.txt',
    'src/parse-share.ts',
    'src/parse-string-7.ts',
    'src/parse-wiz-data.ts',
    'src/regex-extract.ts',
    'src/script_1.js',
    'src/string_3_full.txt',
    'src/fetch-details.ts',
    'src/fetch-share.ts',
    'src/find-line-of-index.ts',
    'src/find-occurrences.ts',
    'src/find-all-backticks.ts',
    'src/list-all-scripts.ts',
    'src/found_string_1.txt',
    'src/found_string_2.txt',
    'src/found_string_3.txt',
    'src/found_string_4.txt',
    'src/found_string_5.txt',
    'src/found_string_6.txt',
    'src/found_string_7.txt',
    'src/found_string_8.txt',
    'src/found_string_9.txt',
    'src/found_string_10.txt'
  ];

  tempFiles.forEach(file => {
    try {
      if (fs.existsSync(file)) {
        fs.unlinkSync(file);
        console.log(`Deleted: ${file}`);
      }
    } catch (err: any) {
      console.error(`Error deleting ${file}:`, err.message);
    }
  });
}

main();
