const mongoose = require("mongoose");
const config = require("../config");

const mongoUserSchema = new mongoose.Schema(
  {
    id: { type: Number, unique: true, index: true },
    first_name: { type: String, required: true, trim: true },
    last_name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0 },
    created_at: { type: Number, required: true },
    updated_at: { type: Number, required: true }
  },
  { versionKey: false }
);

const counterSchema = new mongoose.Schema(
  {
    _id: String,
    seq: { type: Number, default: 0 }
  },
  { versionKey: false }
);

const MongoUser = mongoose.model("MongoUser", mongoUserSchema);
const Counter = mongoose.model("Counter", counterSchema);

async function connectMongo() {
  await mongoose.connect(config.mongoUrl);
}

async function getNextSequence(name) {
  const counter = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return counter.seq;
}

function mapMongoUser(document) {
  if (!document) {
    return null;
  }

  const item = document.toObject ? document.toObject() : document;
  return {
    id: Number(item.id),
    first_name: item.first_name,
    last_name: item.last_name,
    age: Number(item.age),
    created_at: Number(item.created_at),
    updated_at: Number(item.updated_at)
  };
}

async function checkMongo() {
  if (mongoose.connection.readyState !== 1) {
    throw new Error("MongoDB is not connected");
  }

  await mongoose.connection.db.admin().ping();
  return true;
}

async function closeMongo() {
  await mongoose.disconnect();
}

module.exports = {
  MongoUser,
  connectMongo,
  getNextSequence,
  mapMongoUser,
  checkMongo,
  closeMongo
};

