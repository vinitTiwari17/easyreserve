import "dotenv/config";
import mongoose from "mongoose";
import { Restaurant } from "./models/Restaurant";

const data: any[] = [
  { name: "Spice Route", cuisine: "North Indian", city: "Prayagraj", address: "Civil Lines", description: "Slow-cooked curries and fresh tandoor breads in a warm family setting.", rating: 4.5, priceLevel: 2, totalTables: 10 },
  { name: "Dosa Corner", cuisine: "South Indian", city: "Prayagraj", address: "Katra", description: "Crisp dosas, soft idlis and filter coffee, all day.", rating: 4.3, priceLevel: 1, totalTables: 8 },
  { name: "Chai & Chill Cafe", cuisine: "Cafe", city: "Prayagraj", address: "Lukerganj", description: "Cutting chai, sandwiches and a quiet corner to work.", rating: 4.2, priceLevel: 1, totalTables: 9 },
  { name: "Momo Mountain", cuisine: "Tibetan", city: "Prayagraj", address: "Tagore Town", description: "Steamed and fried momos with fiery chutney.", rating: 4.3, priceLevel: 1, totalTables: 7 },
  { name: "Dragon Wok", cuisine: "Chinese", city: "Lucknow", address: "Hazratganj", description: "Wok-fired noodles, dim sum and spicy Sichuan favourites.", rating: 4.4, priceLevel: 2, totalTables: 12 },
  { name: "Pasta Piazza", cuisine: "Italian", city: "Lucknow", address: "Gomti Nagar", description: "Hand-made pasta and wood-fired pizza for a cosy date night.", rating: 4.6, priceLevel: 3, totalTables: 6, seatsPerTable: 2 },
  { name: "Royal Thali House", cuisine: "Thali", city: "Lucknow", address: "Aliganj", description: "A full traditional thali, refilled until you say stop.", rating: 4.5, priceLevel: 2, totalTables: 14 },
  { name: "Kebab Junction", cuisine: "Mughlai", city: "Lucknow", address: "Aminabad", description: "Galouti, seekh and tikka straight off the grill.", rating: 4.6, priceLevel: 2, totalTables: 11 },
  { name: "Biryani House", cuisine: "Mughlai", city: "Delhi", address: "Connaught Place", description: "Dum biryani and melt-in-the-mouth kebabs.", rating: 4.7, priceLevel: 2, totalTables: 15 },
  { name: "Green Bowl", cuisine: "Healthy", city: "Delhi", address: "Saket", description: "Fresh salads, smoothie bowls and light grilled plates.", rating: 4.1, priceLevel: 2, totalTables: 5 },
  { name: "Tandoor Tales", cuisine: "North Indian", city: "Delhi", address: "Karol Bagh", description: "Smoky tandoori platters and rich butter gravies.", rating: 4.4, priceLevel: 2, totalTables: 13 },
  { name: "Sushi Sakura", cuisine: "Japanese", city: "Delhi", address: "Hauz Khas", description: "Fresh sushi, ramen and calm Japanese vibes.", rating: 4.5, priceLevel: 3, totalTables: 6, seatsPerTable: 2 },
  { name: "Coastal Catch", cuisine: "Seafood", city: "Mumbai", address: "Bandra", description: "Fresh catch, coastal curries and crispy fry.", rating: 4.6, priceLevel: 3, totalTables: 10 },
  { name: "Masala Mile", cuisine: "Street Food", city: "Mumbai", address: "Juhu", description: "Vada pav, pav bhaji and chaat all in one stop.", rating: 4.2, priceLevel: 1, totalTables: 12 },
  { name: "Burger Barn", cuisine: "Burgers", city: "Mumbai", address: "Andheri", description: "Juicy burgers, loaded fries and thick shakes.", rating: 4.0, priceLevel: 2, totalTables: 10 },
  { name: "Taco Fiesta", cuisine: "Mexican", city: "Bengaluru", address: "Indiranagar", description: "Tacos, burritos and fresh salsa made every morning.", rating: 4.3, priceLevel: 2, totalTables: 8 },
  { name: "Filter Coffee Lab", cuisine: "Cafe", city: "Bengaluru", address: "Koramangala", description: "Single-origin filter coffee and warm bakes.", rating: 4.5, priceLevel: 2, totalTables: 9 },
  { name: "Udupi Delight", cuisine: "South Indian", city: "Bengaluru", address: "Jayanagar", description: "Soft idlis, crisp vadas and full South Indian meals.", rating: 4.4, priceLevel: 1, totalTables: 14 },
  { name: "Pink City Rasoi", cuisine: "Thali", city: "Jaipur", address: "C-Scheme", description: "Rajasthani dal baati churma and laal maas.", rating: 4.6, priceLevel: 2, totalTables: 12 },
  { name: "Haveli Rooftop", cuisine: "North Indian", city: "Jaipur", address: "Bani Park", description: "Dinner under the stars with royal Rajasthani flavours.", rating: 4.7, priceLevel: 3, totalTables: 8 },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI as string);
  await Restaurant.bulkWrite(
    data.map((r: any) => ({
      updateOne: { filter: { name: r.name }, update: { $set: r }, upsert: true },
    }))
  );
  console.log(`Seeded ${data.length} restaurants`);
  await mongoose.disconnect();
})();