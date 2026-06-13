/* CLI：重置本地数据库为初始演示数据。用法：npm -w server run seed */
import { reseed, dbPath } from "./db.js";

reseed();
console.log(`✓ LocalTrack 数据库已重置为初始演示数据`);
console.log(`  ${dbPath}`);
process.exit(0);
