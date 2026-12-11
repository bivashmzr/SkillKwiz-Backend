import mongoose from "mongoose";
import config from "./config.js";

const cache = globalThis;

export async function connectToDB() {
  if (!config.MONGO_URI) {
    throw new Error("MONGO_URI is not set");
  }

  if (cache._mongooseConn) {
    return cache._mongooseConn;
  }

  if (!cache._mongoosePromise) {
    cache._mongoosePromise = mongoose
      .connect(config.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 5,
      })
      .then((connection) => {
        cache._mongooseConn = connection;
        console.log("Connected to database");
        return connection;
      })
      .catch((error) => {
        cache._mongoosePromise = null;
        throw error;
      });
  }

  return cache._mongoosePromise;
}
