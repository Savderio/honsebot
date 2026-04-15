require("dotenv").config();
const {
  Client,
  Collection,
  GatewayIntentBits,
  ActivityType,
  roleMention,
} = require("discord.js");
const fs = require("node:fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection();

const folders = fs.readdirSync("./commands");

// Registers the commands
for (const folder of folders) {
  const commandFiles = fs
    .readdirSync(`./commands/${folder}`)
    .filter((file) => file.endsWith(".js"));

  for (const file of commandFiles) {
    const command = require(`./commands/${folder}/${file}`);
    client.commands.set(command.data.name, command);
  }
}

// Update commands
require("./slashUpdater");

// Runs the command handler
require("./handlers/commandHandler")(client);

// Log that you're online
client.once("clientReady", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

// Make the bot go online
client.login(process.env.TOKEN);

// Channel where logs will be sent
const LOG_CHANNEL_ID = "1493990730996387981";

// Role to be pinged when the flagged word has been triggered
const ALERT_ROLE_ID = process.env.MOD_ROLE_ID;

// Load flagged words from JSON
const flaggedData = JSON.parse(fs.readFileSync("./flaggedWords.json", "utf8"));
const flaggedWords = flaggedData.words.map((w) => w.toLowerCase());

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const logChannel = client.channels.cache.get(LOG_CHANNEL_ID);
  if (!logChannel) return;

  const content = message.content || "*No text content*";
  const lower = content.toLowerCase();

  // Detect flagged words
  const found = flaggedWords.filter((word) => lower.includes(word));

  // Build log message
  let logText = `
**Channel:** #${message.channel.name}
**Author:** ${message.author.tag}
**Message:** ${content}`;

  if (found.length > 0) {
    logText += `

🚨 **Flagged words detected:** ${found.join(", ")}
<@&${ALERT_ROLE_ID}>`;
  }

  await logChannel.send({ content: logText });
});
