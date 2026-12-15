// change existing user to admin
// npm run make-admin --workspace server -- someone@example.com
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../src/config/mongodb.js';
import User from '../src/models/User.js';

const email = process.argv[2]?.toLowerCase().trim();
if (!email) {
  console.error('Usage: npm run make-admin --workspace server -- <email>');
  process.exit(1);
}

try {
  await connectDB();
  const user = await User.findOneAndUpdate({ email }, { role: 'admin' }, { new: true });
  if (!user) {
    console.error(`No user with email ${email}. Register them first.`);
    process.exitCode = 1;
  } else {
    console.log(`${user.email} is now an admin.`);
  }
} catch (err) {
  console.error('Failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
