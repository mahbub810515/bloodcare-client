import { MongoClient, type Db } from "mongodb"

const uri = process.env.MONGODB_URI as string
const DB_NAME = "bloodcare"

declare global {
  var _bloodcareMongoClientPromise: Promise<MongoClient> | undefined
}

function getClientPromise() {
  if (!global._bloodcareMongoClientPromise) {
    const client = new MongoClient(uri)
    global._bloodcareMongoClientPromise = client.connect()
  }
  return global._bloodcareMongoClientPromise
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise()
  return client.db(DB_NAME)
}

export async function connectToMongoDB() {
  try {
    const client = await getClientPromise()
    console.log("You successfully connected to MongoDB!")
    return client
  } catch (err) {
    console.dir(err)
  }
}

export async function disconnectFromMongoDB() {
  const client = await getClientPromise()
  await client.close()
  global._bloodcareMongoClientPromise = undefined
}
