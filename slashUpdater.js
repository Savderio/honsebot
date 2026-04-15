require("dotenv").config();
const { REST, Routes } = require("discord.js");
const fs = require("node:fs");
const path = require("node:path");

const commands = []; // Creates a list of all commands
const folders = fs.readdirSync("./commands"); // Creates a list of all the folders in ./commands

// Get all the commands from all folders in ./commands
for (const folder of folders) {
  const commandFiles = fs
    .readdirSync(`./commands/${folder}`)
    .filter((file) => file.endsWith(".js"));

  for (const file of commandFiles) {
    const command = require(`./commands/${folder}/${file}`);
    commands.push(command.data.toJSON());
  }
}

const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);

// Registers the commands
(async () => {
  try {
    console.log(`Refreshing ${commands.length} slash commands...`);

    const data = await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        process.env.GUILD_ID,
      ),
      { body: commands },
    );

    console.log(`Loaded ${data.length} commands.`);
  } catch (error) {
    console.error(error);
  }
})();
