const { Client, GatewayIntentBits, Partials } = require('discord.js');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Авторизація в Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// Налаштування Discord бота
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildPresences
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

client.once('ready', () => {
  console.log(`[BOT] Успешно запущен как ${client.user.tag}`);
});

// Автоматичний облік повідомлень від модераторів
client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  const discordId = message.author.id;
  const username = message.author.username;
  const avatarUrl = message.author.displayAvatarURL();

  // Перевірка чи модератор є в базі
  const { data: moderator } = await supabase
    .from('moderators')
    .select('*')
    .eq('discord_id', discordId)
    .single();

  if (moderator) {
    // Додаємо +1 до лічильника повідомлень
    await supabase
      .from('moderators')
      .update({ 
        messages_count: (moderator.messages_count || 0) + 1,
        username: username,
        avatar_url: avatarUrl
      })
      .eq('discord_id', discordId);
  }
});

// Запуск бота
client.login(process.env.DISCORD_TOKEN);
