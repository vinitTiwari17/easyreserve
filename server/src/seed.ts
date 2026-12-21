import "dotenv/config";
import mongoose from "mongoose";
import { Restaurant } from "./models/Restaurant";

const data = [
  { name: "Spice Route", cuisine: "North Indian", city: "Prayagraj", address: "Civil Lines", totalTables: 10 },
  { name: "Dosa Corner", cuisine: "South Indian", city: "Prayagraj", address: "Katra", totalTables: 8 },
  { name: "Dragon Wok", cuisine: "Chinese", city: "Lucknow", address: "Hazratganj", totalTables: 12 },
  { name: "Pasta Piazza", cuisine: "Italian", city: "Lucknow", address: "Gomti Nagar", totalTables: 6, seatsPerTable: 2 },
  { name: "Biryani House", cuisine: "Mughlai", city: "Delhi", address: "Connaught Place", totalTables: 15 },
  { name: "Green Bowl", cuisine: "Healthy", city: "Delhi", address: "Saket", totalTables: 5 },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI as string);
  if ((await Restaurant.countDocuments()) === 0) {
    await Restaurant.insertMany(data);
    console.log("Seeded");
  } else console.log("Already has data");
  await mongoose.disconnect();
})();