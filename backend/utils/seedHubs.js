require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const SEED_HUBS = [
  {
    name: 'Ahmedabad Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    let insertedCount = 0;
    for (const hubData of SEED_HUBS) {
      const existing = await Hub.findOne({
        name: hubData.name,
        pincode: hubData.pincode,
      });

      if (!existing) {
        await Hub.create(hubData);
        insertedCount += 1;
        console.log(`Inserted hub: ${hubData.name} (${hubData.pincode})`);
      } else {
        console.log(`Skipped existing hub: ${hubData.name} (${hubData.pincode})`);
      }
    }

    console.log(`Hub seeding complete. Newly inserted: ${insertedCount}`);
  } catch (err) {
    console.error('Hub seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedHubs();
