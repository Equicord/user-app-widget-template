import { Elysia } from "elysia";
import { oauthRoutes } from "./routes/oauth.js";
import { getMongoDatabase, getAccountsCollection, updateUserAccount } from "../database/mongo.js";
import { refreshOAuthToken, patchApplicationIdentityProfile } from "../services/discord.service.js";
import { DynamicDataType } from "../types/widget.types.js";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 3000;

const app = new Elysia();

app.onRequest(({ request }) => {
  console.log(`[HTTP] ${request.method} ${request.url}`);
});

app.use(oauthRoutes);

app.get("/", () => {
  return { status: "ok", service: "Discord User App Widget OAuth Service" };
});

async function bootstrap() {
  try {
    console.log("Initializing MongoDB database connection...");
    await getMongoDatabase();
  } catch (dbErr) {
    console.warn("MongoDB connection failed. OAuth callback will fail, but the server is starting.");
  }

  app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
  });

  const enableDaily = process.env.AUTO_REFRESH_DAILY === 'true';
  if (enableDaily) {
    const runDailyRefresh = async () => {
      try {
        console.log('[RefreshJob] Starting daily refresh run...');
        const collection = await getAccountsCollection();
        const cursor = collection.find({ discordOAuth: { $exists: true } });

        for await (const account of cursor) {
          const userId: string = account.userId;
          const oauth = account.discordOAuth as any;

          try {
            if (Date.now() >= oauth.expiresAt) {
              console.log(`[RefreshJob] Refreshing token for user ${userId}`);
              const newTokens = await refreshOAuthToken(oauth.refreshToken);
              await updateUserAccount(userId, { discordOAuth: newTokens });
            }

            const externalAccountId = account.externalAccountId || `EXT-${String(userId).slice(-8)}`;
            const mockProfileFromYourApi = {
              username: `AutoRefreshedUser-${userId.slice(-6)}`,
              metadata: { last_synced: new Date().toISOString() },
              data: {
                primary: {
                  season: 'Auto Sync',
                  rank_name: 'Daily Update',
                  highest_rank: 'N/A',
                  playtime_hours: 0,
                  total_wins: 0,
                  total_games: 0,
                  server_name: 'AutoJob',
                  user_id: externalAccountId,
                },
                dynamic: [
                  { type: DynamicDataType.TEXT, name: 'auto_refresh', value: 'true' },
                  { type: DynamicDataType.NUMBER, name: 'refresh_day', value: new Date().getDate() },
                ],
              },
            };

            await patchApplicationIdentityProfile(userId, externalAccountId, mockProfileFromYourApi);
            console.log(`[RefreshJob] Successfully refreshed profile for ${userId}`);
          } catch (innerErr) {
            console.warn(`[RefreshJob] Failed to refresh ${userId}:`, innerErr);
          }
        }

        console.log('[RefreshJob] Daily refresh run completed.');
      } catch (err) {
        console.error('[RefreshJob] Error during daily refresh run:', err);
      }
    };

    runDailyRefresh().catch((e) => console.error(e));
    setInterval(runDailyRefresh, 24 * 60 * 60 * 1000);
  } else {
    console.log('AUTO_REFRESH_DAILY disabled; no daily refresh job scheduled.');
  }
}

bootstrap().catch((err) => {
  console.error("Critical server bootstrap error:", err);
});
