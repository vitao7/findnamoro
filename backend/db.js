import { MongoMemoryServer } from "mongodb-memory-server";

const mongod = await MongoMemoryServer.create();

export default mongod;
