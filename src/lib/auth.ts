import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { nextCookies } from "better-auth/next-js";
import { getOAuthState } from "better-auth/api";

const mongodbUri =
  process.env.MONGODB_URI ||
  "mongodb://127.0.0.1:27017/greenbasket";

const dbName = process.env.DB_NAME || "greenbasket";

declare global {
  // eslint-disable-next-line no-var
  var _greenbasketMongoClient: MongoClient | undefined;
}

const mongoClient =
  global._greenbasketMongoClient ?? new MongoClient(mongodbUri);

if (process.env.NODE_ENV !== "production") {
  global._greenbasketMongoClient = mongoClient;
}

const db = mongoClient.db(dbName);

export const auth = betterAuth({
  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000",

  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db, {
    client: mongoClient,
    usePlural: true,
  }),

  // Email and Password Authentication
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
    autoSignIn: true,
  },

  // Google Authentication
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      prompt: "select_account",
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "customer",
        input: true,
      },
      photoURL: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },

  trustedOrigins: [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
    "http://localhost:3000",
  ].filter((origin): origin is string => Boolean(origin)),

  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          const userData = user as Record<string, unknown>;

          let requestedRole =
            typeof userData.role === "string"
              ? userData.role
              : "customer";

          // Google OAuth Registration Role Validation
          if (ctx?.path === "/callback/:id") {
            const oauthState = await getOAuthState<{
              role?: unknown;
            }>();

            const googleRequestedRole = oauthState?.role;

            requestedRole =
              typeof googleRequestedRole === "string"
                ? googleRequestedRole
                : "customer";
          }

          // Only Customer and Manager are allowed
          const allowedRoles = new Set(["customer", "manager"]);

          const role = allowedRoles.has(requestedRole)
            ? requestedRole
            : "customer";

          // Normalize Photo URL
          const photoURLRaw = userData.photoURL;

          const photoURL =
            typeof photoURLRaw === "string" &&
            photoURLRaw.trim().length > 0
              ? photoURLRaw.trim()
              : null;

          // Normalize Name
          const name =
            typeof user.name === "string" &&
            user.name.trim().length > 0
              ? user.name.trim()
              : user.name;

          return {
            data: {
              ...user,
              name,
              role,
              photoURL,
              image:
                typeof user.image === "string" &&
                user.image.trim().length > 0
                  ? user.image
                  : photoURL,
            },
          };
        },

        after: async (user) => {
          try {
            if (
              (user as Record<string, unknown>).role !== "customer"
            ) {
              return;
            }

            const settingsDoc = await db
              .collection("settings")
              .findOne({ type: "general" });

            const settings = {
              emailNotifications: true,
              orderNotifications: true,
              newCustomerRegistration: true,
              ...(settingsDoc?.values || {}),
            };

            if (settings.newCustomerRegistration === false) {
              return;
            }

            const admins = await db
              .collection("users")
              .find(
                { role: "admin" },
                { projection: { _id: 1, id: 1 } }
              )
              .toArray();

            const userId = String(
              (user as any).id || (user as any)._id || ""
            );

            if (!userId || admins.length === 0) {
              return;
            }

            const now = new Date();

            const docs = admins.map((admin) => {
              const adminId = String(
                (admin as any).id || (admin as any)._id
              );

              return {
                userId: adminId,
                title: "New Customer Registered",
                message: `${
                  user.name || "A new customer"
                } has registered on GreenBasket.`,
                type: "account",
                category: "new_customer_registration",
                relatedId: userId,
                link: `/admin/dashboard/users?highlight=${userId}`,
                isRead: false,
                createdAt: now,
                dedupeKey: `new_customer_registration:${userId}:admin:${adminId}`,
              };
            });

            for (const doc of docs) {
              await db.collection("notifications").updateOne(
                { dedupeKey: doc.dedupeKey },
                { $setOnInsert: doc },
                { upsert: true }
              );
            }
          } catch (error) {
            console.error(
              "New customer admin notification error:",
              error
            );
          }
        },
      },
    },
  },

  advanced: {
    defaultCookieAttributes: {
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
  },

  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;