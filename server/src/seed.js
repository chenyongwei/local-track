/* CLI：将演示账户(demo@test.com)的数据重置为初始演示数据。 */
import { ensureSeeded, seedDemo, getUserByEmail, DEMO_EMAIL, dbPath } from "./db.js";

ensureSeeded();
const demo = getUserByEmail(DEMO_EMAIL);
seedDemo(demo.id);
console.log(`✓ 演示账户 ${DEMO_EMAIL} 的数据已重置为初始演示数据`);
console.log(`  ${dbPath}`);
process.exit(0);
