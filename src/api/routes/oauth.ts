import { Elysia } from "elysia";
import { updateUserAccount } from "../../database/mongo.js";
import { exchangeCodeForToken } from "../../services/discord.service.js";

export const oauthRoutes = new Elysia();

oauthRoutes.get("/oauth/discord/callback", async ({ query, set }) => {
  const code = query.code;
  const state = query.state;

  if (!state) {
    console.error("OAuth callback missing state parameter");
    set.status = 400;
    set.headers = { "content-type": "text/plain; charset=utf-8" };
    return `Link Failed\nMissing State Parameter\n\nCould not determine your Discord account context. Please restart the linking process by running /link inside Discord.`;
  }

  const userId = String(state);

  if (!code) {
    set.status = 400;
    set.headers = { "content-type": "text/plain; charset=utf-8" };
    return `Link Failed\nAuthorization Code Missing\n\nNo OAuth code was returned by Discord. Please try linking again from Discord.`;
  }

  try {
    const tokenInfo = await exchangeCodeForToken(code);
    const success = await updateUserAccount(userId, {
      discordOAuth: tokenInfo,
      externalAccountId: `EXT-${userId.slice(-8)}`,
    });

    if (!success) {
      throw new Error("Failed to save credentials to database.");
    }

    set.status = 200;
    set.status = 200;
    set.headers = { "content-type": "text/plain; charset=utf-8" };
    return `Successfully Authenticated\nAccount Successfully Linked!\n\nYour game achievements and profile stats are now connected. You can safely close this browser window and run /refresh in Discord to update your profile widget card.`;
  } catch (error: any) {
    console.error("OAuth authentication error:", error);
    set.status = 500;
    set.headers = { "content-type": "text/plain; charset=utf-8" };
    return `Link Failed\nAuthentication Failed\n\nThere was a problem exchanging credentials with Discord:\n\n${error?.message || String(error)}`;
  }
});
