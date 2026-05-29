const express = require("express");
const { MongoUser, getNextSequence, mapMongoUser } = require("../db/mongo");
const { unixNow } = require("../db/postgres");
const { HttpError, parseId, validateUserCreate, validateUserPatch } = require("../utils/validation");

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const data = validateUserCreate(req.body);
    const now = unixNow();
    const id = await getNextSequence("mongo_users");
    const user = await MongoUser.create({
      id,
      ...data,
      created_at: now,
      updated_at: now
    });

    res.status(201).json(mapMongoUser(user));
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const users = await MongoUser.find().sort({ id: 1 });
    res.json(users.map(mapMongoUser));
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const user = await MongoUser.findOne({ id });

    if (!user) {
      throw new HttpError(404, "Mongo user not found");
    }

    res.json(mapMongoUser(user));
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const data = validateUserPatch(req.body);
    const user = await MongoUser.findOneAndUpdate(
      { id },
      { ...data, updated_at: unixNow() },
      { new: true }
    );

    if (!user) {
      throw new HttpError(404, "Mongo user not found");
    }

    res.json(mapMongoUser(user));
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const user = await MongoUser.findOneAndDelete({ id });

    if (!user) {
      throw new HttpError(404, "Mongo user not found");
    }

    res.json({
      message: "Mongo user deleted",
      data: mapMongoUser(user)
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

