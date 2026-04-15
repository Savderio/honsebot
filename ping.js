const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Pong! Checks the response time in ms!"),

  async execute(interaction) {
    await interaction.reply(`Pong! ${interaction.client.ws.ping}ms ;p`);
  },
};
