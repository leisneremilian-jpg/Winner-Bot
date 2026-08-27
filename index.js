// index.js
// Winner Bot - postet auf /winner ein gestyltes Embed mit Gewinner-Infos.
// Nur der User mit der ID in OWNER_ID darf den Command benutzen.

require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  MessageFlags,
} = require('discord.js');

const { DISCORD_TOKEN, OWNER_ID } = process.env;

if (!DISCORD_TOKEN || !OWNER_ID) {
  console.error('❌ DISCORD_TOKEN und OWNER_ID müssen in der .env Datei gesetzt sein.');
  process.exit(1);
}

// Krone als "Bild" oben rechts im Embed (statt eines Spieler-Skins wie im Beispielbild)
const CROWN_THUMBNAIL_URL =
  'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f451.png';

// Reihenfolge der Reaktionen, die automatisch unter die Nachricht gesetzt werden
const REACTIONS = ['👑', '🎉', '🏆', '🔥'];

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once('clientReady', () => {
  console.log(`✅ Eingeloggt als ${client.user.tag}`);
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== 'winner') return;

  // --- Absolute Zugriffskontrolle: NUR OWNER_ID darf den Command nutzen ---
  if (interaction.user.id !== OWNER_ID) {
    await interaction.reply({
      content: '⛔ Du bist nicht berechtigt, diesen Command zu benutzen.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const username = interaction.options.getString('username', true);
  const teilnehmer = interaction.options.getInteger('teilnehmer', true);
  const region = interaction.options.getString('region', true);
  const gamemode = interaction.options.getString('gamemode', true);

  const embed = new EmbedBuilder()
    .setColor(0xffd700) // Gold - erzeugt den goldenen Streifen links im Embed
    .setAuthor({
      name: 'Winner Bot',
      iconURL: client.user.displayAvatarURL(),
    })
    .setTitle('🏆 Winner')
    .setThumbnail(CROWN_THUMBNAIL_URL)
    .addFields(
      { name: 'Anzahl Teilnehmer:', value: `${teilnehmer}`, inline: false },
      { name: 'Username:', value: username, inline: false },
      { name: 'Region:', value: region, inline: false },
      { name: 'Gamemode:', value: gamemode, inline: false }
    )
    .setTimestamp();

  const sentMessage = await interaction.reply({
    embeds: [embed],
    withResponse: true,
  });

  // Reaktionen automatisch hinzufügen, damit Leute direkt drauf reagieren können
  try {
    const message = sentMessage.resource?.message ?? (await interaction.fetchReply());
    for (const emoji of REACTIONS) {
      await message.react(emoji);
    }
  } catch (err) {
    console.error('⚠️ Konnte Reaktionen nicht hinzufügen:', err);
  }
});

client.login(DISCORD_TOKEN);
