import { betterAuth } from "better-auth"
import { MongoClient } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const client = new MongoClient(process.env.MONGODB_URI as string)
const db = client.db("bloodcare")

export const auth = betterAuth({
  baseURL: (
    process.env.BETTER_AUTH_BASE_URL ?? "http://localhost:3000"
  ).replace(/\/+$/, ""),
  user: {
    additionalFields: {
      role: {
        type: ["donor", "volunteer", "admin"],
        required: true,
        defaultValue: "donor",
        input: true,
      },
      status: {
        type: ["active", "blocked"],
        required: false,
        defaultValue: "active",
        input: false,
      },
      bloodGroup: {
        type: "string",
        required: true,
        defaultValue: "A+",
        input: true,
      },
      district: {
        type: "string",
        required: true,
        input: true,
      },
      upazila: {
        type: "string",
        required: true,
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
