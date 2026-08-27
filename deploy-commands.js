// deploy-commands.js
// Registriert den /winner Slash-Command bei Discord.
// Ausführen mit: npm run deploy

require('dotenv').config();
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID) {
  console.error('❌ DISCORD_TOKEN und CLIENT_ID müssen in der .env Datei gesetzt sein.');
  process.exit(1);
}

const winnerCommand = new SlashCommandBuilder()
  .setName('winner')
  .setDescription('Postet ein Winner-Ergebnis')
  .addStringOption(option =>
    option
      .setName('username')
      .setDescription('Der Username des Gewinners')
      .setRequired(true)
  )
  .addIntegerOption(option =>
    option
      .setName('teilnehmer')
      .setDescription('Anzahl der Teilnehmer')
      .setRequired(true)
      .setMinValue(1)
  )
  .addStringOption(option =>
    option
      .setName('region')
      .setDescription('Region des Gewinners')
      .setRequired(true)
      .addChoices(
        { name: 'EU', value: 'EU' },
        { name: 'NA', value: 'NA' },
        { name: 'AS', value: 'AS' },
        { name: 'OC', value: 'OC' }
      )
  )
  .addStringOption(option =>
    option
      .setName('gamemode')
      .setDescription('Gamemode')
      .setRequired(true)
      .addChoices(
        { name: 'Mace', value: 'Mace' },
        { name: 'Sword', value: 'Sword' },
        { name: 'Axe', value: 'Axe' },
        { name: 'Pot', value: 'Pot' },
        { name: 'SMP', value: 'SMP' },
        { name: 'Crystal', value: 'Crystal' },
        { name: 'NethPot', value: 'NethPot' },
        { name: 'UHC', value: 'UHC' }
      )
  )
  // Standardmäßig für niemanden sichtbar/nutzbar außer Admins -
  // die eigentliche Beschränkung auf DICH läuft zusätzlich per OWNER_ID Check in index.js
  .setDefaultMemberPermissions(0)
  .toJSON();

const commands = [winnerCommand];

const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);

(async () => {
  try {
    if (GUILD_ID) {
      console.log('⏳ Registriere Commands für einen einzelnen Server (sofort verfügbar)...');
      await rest.put(
        Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
        { body: commands }
      );
      console.log('✅ Guild-Commands erfolgreich registriert.');
    } else {
      console.log('⏳ Registriere globale Commands (kann bis zu 1 Stunde dauern)...');
      await rest.put(
        Routes.applicationCommands(CLIENT_ID),
        { body: commands }
      );
      console.log('✅ Globale Commands erfolgreich registriert.');
    }
  } catch (error) {
    console.error('❌ Fehler beim Registrieren der Commands:', error);
  }
})();
