import { ChatInputCommandInteraction, SlashCommandBuilder, EmbedBuilder } from "discord.js";
import { getUserAccount } from "../../database/mongo.js";
import { patchApplicationIdentityProfile, refreshOAuthToken } from "../../services/discord.service.js";
import { DynamicDataType } from "../../types/widget.types.js";

export const data = new SlashCommandBuilder()
  .setName("refresh")
  .setDescription("Refresh your external stats on your Discord profile card");

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply({ ephemeral: true });

  const userId = interaction.user.id;

  const account = await getUserAccount(userId);
  if (!account || !account.discordOAuth) {
    const embed = new EmbedBuilder()
      .setTitle("No Linked Account Found")
      .setDescription("You need to link your account before refreshing. Please use `/link` first.")
      .setColor(0xff0000);
    await interaction.editReply({ embeds: [embed] });
    return;
  }

  const oauth = account.discordOAuth;

  if (Date.now() >= oauth.expiresAt) {
    try {
      console.log(`Refreshing Discord OAuth token for user: ${userId}`);
      await refreshOAuthToken(oauth.refreshToken);
    } catch (refreshErr) {
      const embed = new EmbedBuilder()
        .setTitle("Re-authentication Required")
        .setDescription("Your Discord authentication has expired and could not be auto-refreshed. Please run `/link` again.")
        .setColor(0xffaa00);
      await interaction.editReply({ embeds: [embed] });
      return;
    }
  }

  try {
    const externalAccountId = account.externalAccountId || "EXT-12345678";

    // Mock profile payload
    const mockProfileFromYourApi = {
      username: "AuditoryExplorer",
      metadata: {
        last_synced: new Date().toISOString(),
      },
      data: {
        primary: {
          season: "Recently Scrobbled",
          rank_name: "Top Track: Karma Police",
          highest_rank: "Top Artist: Radiohead",
          playtime_hours: 452.8,
          total_wins: 12850,
          total_games: 480,
          server_name: "Last.fm Account",
          user_id: externalAccountId,
        },
        dynamic: [
          {
            type: DynamicDataType.TEXT,
            name: "favorite_genre",
            value: "Alternative Rock",
          },
          {
            type: DynamicDataType.NUMBER,
            name: "listening_streak_days",
            value: 12,
          },
        ],
      },
    };

    const payload = mockProfileFromYourApi;
    const externalUserId = externalAccountId;

    const success = await patchApplicationIdentityProfile(userId, externalUserId, payload);

    if (success) {
      const embed = new EmbedBuilder()
        .setTitle("Profile Card Updated")
        .setDescription("Successfully refreshed and updated your statistics on your Discord profile card!")
        .setColor(0x00ff00);
      await interaction.editReply({ embeds: [embed] });
    } else {
      throw new Error("Discord API update returned unsuccessful status.");
    }
  } catch (err: any) {
    console.error("Refresh failed:", err);
    const embed = new EmbedBuilder()
      .setTitle("Refresh Failed")
      .setDescription(`Failed to update profile widget card:\n\`\`\`\n${err?.message || err}\n\`\`\``)
      .setColor(0xff0000);
    await interaction.editReply({ embeds: [embed] });
  }
}
