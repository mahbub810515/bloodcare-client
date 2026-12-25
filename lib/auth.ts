import { betterAuth, input } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const client = new MongoClient(process.env.MONGODB_URI as string)
const db = client.db("bloodcare")

export const auth = betterAuth({
  user: {
    additionalFields: {
      role: {
        type: ["donor", "volunteer "],
        required: true,
        defaultValue: "donor",
        input: true,
      },
    
    },
  },
  //...other options
  emailAndPassword: {
    enabled: true,
  },

  database: mongodbAdapter(db, {
    client,
  }),
})
