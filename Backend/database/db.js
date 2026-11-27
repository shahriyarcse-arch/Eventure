const mongoose = require("mongoose");

const connectToDatabse = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database Connection SuccessFully.");
  } catch (e) {
    console.log("Database Connection Failed.", e.message);
    process.exit(1);
  }
};

module.exports = connectToDatabse;
