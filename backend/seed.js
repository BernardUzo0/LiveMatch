import "dotenv/config";
import mongoose from "mongoose";
import { readFileSync } from "fs";
import Creator from "./models/Creator.js";
import { connectDB } from "./connectDB.js";

async function seedDatabase() {
    try {
        await connectDB();

        const creators = JSON.parse(
            readFileSync(
                new URL(
                    "../data/livematch_synthetic_200_creators.json",
                    import.meta.url
                ),
                "utf8"
            )
        );

        await Creator.init();

        const operations = creators.map(creator => ({
            updateOne: {
                filter: { creatorId: creator.creatorId },
                update: { $set: creator },
                upsert: true
            }
        }));

        await Creator.bulkWrite(operations);

        const count = await Creator.countDocuments({
            dataOrigin: "synthetic"
        });

        console.log(`Synthetic creators in database: ${count}`);

    } catch (error) {
        console.error("Import failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();