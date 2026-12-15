import "dotenv/config";
import { ensureMongoSeeded } from "./lib/repository.js";
async function main() {
    await ensureMongoSeeded();
    console.log("Anupama Foundation MongoDB seeded successfully.");
    process.exit(0);
}
main().catch((err) => {
    console.error(err);
    process.exit(1);
});
