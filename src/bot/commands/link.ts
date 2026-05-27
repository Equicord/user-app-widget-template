import { ChatInputCommandInteraction, SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from "discord.js";
import dotenv from "dotenv";
import { getUserAccount } from "../../database/mongo.js";

dotenv.config();

const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID || "";
const DISCORD_REDIRECT_URI = process.env.DISCORD_REDIRECT_URI || "";

const OAUTH_LINK = `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(DISCORD_CLIENT_ID)}&response_type=code&redirect_uri=${encodeURIComponent(DISCORD_REDIRECT_URI)}&scope=openid+sdk.social_layer`;

export const data = new SlashCommandBuilder()
  .setName("link")
  .setDescription("Link your Discord account to your external stats profil");

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
  await interaction.deferReply({ ephemeral: true });

  const userId = interaction.user.id;
  const account = await getUserAccount(userId);

  if (!account) {
    await interaction.editReply({
      content: "You are not linked to an external service. Please link your account first using `/link`.",
    });
    return;
  }

  const state = encodeURIComponent(userId);
  const url = `${OAUTH_LINK}&state=${state}`;

  const embed = new EmbedBuilder()
    .setTitle("Link Your Account")
    .setDescription("Click the button below to link your external service account and display your stats directly on your Discord profile card!")
    .setColor(0x5865F2);

  const button = new ButtonBuilder()
    .setLabel("Link Account")
    .setStyle(ButtonStyle.Link)
    .setURL(url);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(button);

  await interaction.editReply({
    embeds: [embed],
    components: [row],
  });
}
