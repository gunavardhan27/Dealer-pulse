import fs from 'fs';
import path from 'path';
import { DealershipData } from './interface';

export function getDealershipData(): DealershipData {
  const filePath = path.join(process.cwd(), 'data', 'dealership_data.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents) as DealershipData;
}

export function getAllMonths() {
  return ["2025-06", "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", "2025-12"];
}
