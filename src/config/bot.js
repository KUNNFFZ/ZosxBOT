import 'dotenv/config';

import {
    Client,
    Events,
    GatewayIntentBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionFlagsBits
} from 'discord.js';

// =====================================
// PROCESS ERROR HANDLERS
// กันบอทดับเงียบ ๆ และแสดง error ใน terminal
// =====================================

process.on('unhandledRejection', err => {
    console.error('[UNHANDLED REJECTION]', err);
});

process.on('uncaughtException', err => {
    console.error('[UNCAUGHT EXCEPTION]', err);
});

// =====================================
// DOWNLOAD LINKS
// แก้ชื่อและลิงก์ตรงนี้
// =====================================

const DOWNLOADS = [
    {
        name: 'ตัวรัน Delta IOS',
        url: 'https://deltaexploits.gg/delta-executor-ios',
        emoji: '📦'
    },
    {
        name: 'ตัวรัน Delta Android',
        url: 'https://delta.filenetwork.vip/android.html',
        emoji: '📥'
    }
];

// =====================================
// BOT CLIENT
// =====================================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages
    ]
});
// =====================================
// BOT ONLINE
// =====================================

client.once(Events.ClientReady, readyClient => {
    console.log('================================');
    console.log(`Logged in as ${readyClient.user.tag}!`);
    console.log('Zosx Hub Bot is ready!');
    console.log('================================');
});

client.on(Events.Error, err => {
    console.error('[CLIENT ERROR]', err);
});

// =====================================
// INTERACTION SYSTEM
// =====================================

client.on(Events.InteractionCreate, async interaction => {

    // LOG ทุก interaction ที่บอทได้รับ
    const label = interaction.isButton()
        ? `button:${interaction.customId}`
        : interaction.isChatInputCommand()
            ? `command:/${interaction.commandName}`
            : interaction.type;

    console.log(`[INTERACTION] ${interaction.user.tag} -> ${label}`);

    try {

        // =====================================
        // VERIFY BUTTON
        // =====================================

        if (interaction.isButton()) {

            if (interaction.customId !== 'verify_button') return;

            // ตอบรับทันที ป้องกัน "didn't respond in time"
            await interaction.deferReply({ ephemeral: true });

            const roleId = process.env.VERIFY_ROLE_ID?.trim();

            if (!roleId) {
                await interaction.editReply('ระบบยังไม่ได้ตั้งค่ายศ Member กรุณาติดต่อทีมงาน');
                return;
            }

            // ใช้ interaction.member ที่มาพร้อม interaction ไม่ต้อง fetch ใหม่
            const member = interaction.member;

            if (member.roles.cache.has(roleId)) {
                await interaction.editReply('คุณได้รับยศ Member แล้ว!');
                return;
            }

            try {
                await member.roles.add(roleId);
                await interaction.editReply('ยืนยันตัวตนสำเร็จ! คุณได้รับยศ Member แล้ว 🛡️');
                console.log(`${interaction.user.tag} verified successfully`);
            } catch (err) {
                console.error('Verify failed:', err.message);
                await interaction.editReply(
                    'ให้ยศไม่สำเร็จ กรุณาตรวจสอบว่าบอทมีสิทธิ์ Manage Roles และยศบอทอยู่สูงกว่ายศ Member'
                );
            }

            return;
        }

        // =====================================
        // SLASH COMMANDS
        // =====================================

        if (!interaction.isChatInputCommand()) return;

        // =====================================
        // PING
        // =====================================

        if (interaction.commandName === 'ping') {

            await interaction.reply({
                content: 'Pong! 🏓',
                ephemeral: true
            });

            return;
        }

        // =====================================
        // VERIFY COMMAND
        // =====================================

        if (interaction.commandName === 'verify') {

            const embed = new EmbedBuilder()
                .setColor('#FF3333')
                .setTitle('VERIFICATION')
                .setDescription(`
ยินดีต้อนรับสู่ Zosx Hub!

กรุณายืนยันตัวตนก่อนเข้าใช้งานเซิร์ฟเวอร์

**วิธียืนยันตัวตน**
1. อ่านกฎของเซิร์ฟเวอร์
2. กดปุ่มยืนยันตัวตนด้านล่าง
3. ระบบจะมอบยศ Member ให้โดยอัตโนมัติ
                `)
                .setFooter({
                    text: 'Zosx Hub • Verification System'
                });

            const button = new ButtonBuilder()
                .setCustomId('verify_button')
                .setLabel('ยืนยันตัวตน')
                .setEmoji('🛡️')
                .setStyle(ButtonStyle.Success);

            const row = new ActionRowBuilder()
                .addComponents(button);

            await interaction.reply({
                embeds: [embed],
                components: [row]
            });

            return;
        }

        // =====================================
        // GIVEROLE COMMAND (ทางสำรองแทนปุ่ม)
        // =====================================

        if (interaction.commandName === 'giverole') {

            await interaction.deferReply({ ephemeral: true });

            const roleId = process.env.VERIFY_ROLE_ID?.trim();

            if (!roleId) {
                await interaction.editReply('ระบบยังไม่ได้ตั้งค่ายศ Member');
                return;
            }

            if (interaction.member.roles.cache.has(roleId)) {
                await interaction.editReply('คุณได้รับยศ Member แล้ว!');
                return;
            }

            try {
                await interaction.member.roles.add(roleId);
                await interaction.editReply('ยืนยันตัวตนสำเร็จ! คุณได้รับยศ Member แล้ว 🛡️');
            } catch (err) {
                console.error('Giverole failed:', err.message);
                await interaction.editReply(
                    'ให้ยศไม่สำเร็จ กรุณาตรวจสอบว่าบอทมีสิทธิ์ Manage Roles และยศบอทอยู่สูงกว่ายศ Member'
                );
            }

            return;
        }

        // =====================================
        // RULES COMMAND
        // =====================================

        if (interaction.commandName === 'rules') {

            const embed = new EmbedBuilder()
                .setColor('#FF3333')
                .setTitle('Zosx Hub | กฎเซิร์ฟเวอร์')
                .setDescription(`
**1. กฎทั่วไป**
• กรุณาให้เกียรติสมาชิกทุกคน
• ห้ามใช้คำหยาบคายหรือก่อกวนผู้อื่น
• ห้ามส่งข้อความสแปม

**2. การใช้งาน**
• กรุณาใช้ห้องแชตให้ถูกประเภท
• ห้ามโฆษณาโดยไม่ได้รับอนุญาต

**3. การซื้อขาย**
• ตรวจสอบรายละเอียดสินค้าก่อนซื้อขาย
• หากซื้อขายแล้วโดนเกรียน ผมไม่รับผิดชอบใดๆ

**4. การแจ้งปัญหา**
• หากพบปัญหา กรุณาใช้ช่องแชทที่ได้เตรียมไว้ให้
• รอคนมาตอบอย่างใจเย็น ห้ามสแปม

**5. บทลงโทษ**
• ผู้ที่ฝ่าฝืนกฎอาจได้รับคำเตือนหรือถูกแบน
                `)
                .setFooter({
                    text: 'Zosx Hub • Server Rules'
                })
                .setTimestamp();

            await interaction.reply({
                embeds: [embed]
            });

            return;
        }

        // =====================================
        // DOWNLOADS COMMAND
        // =====================================

        if (interaction.commandName === 'downloads') {

            await interaction.deferReply();

            const downloadText = DOWNLOADS.map(item =>
                `# ${item.emoji} [${item.name}](${item.url})`
            ).join('\n\n');

            const embed = new EmbedBuilder()
                .setColor('#3998FF')
                .setTitle('📥 Zosx Hub | Download Center')
                .setDescription(`
ยินดีต้อนรับสู่ห้องดาวน์โหลด

เลือกโปรแกรมที่คุณต้องการดาวน์โหลดได้จากรายการด้านล่าง

━━━━━━━━━━━━━━━━━━

📦 **Available Downloads**

${downloadText}

━━━━━━━━━━━━━━━━━━

⚠️ กรุณาตรวจสอบลิงก์ก่อนดาวน์โหลดทุกครั้ง
                `)
                .setFooter({
                    text: 'Zosx Hub • Download System'
                })
                .setTimestamp();

            await interaction.editReply({
                embeds: [embed]
            });

            return;
        }

    } catch (error) {

        console.error('========== BOT ERROR ==========');
        console.error('Message:', error.message);
        console.error('Code:', error.code);
        console.error(error);
        console.error('================================');

        const errorMessage =
            'เกิดข้อผิดพลาด กรุณาติดต่อทีมงาน';

        if (interaction.deferred || interaction.replied) {

            await interaction.followUp({
                content: errorMessage,
                ephemeral: true
            }).catch(console.error);

        } else {

            await interaction.reply({
                content: errorMessage,
                ephemeral: true
            }).catch(console.error);

        }
    }
});
// =====================================
// CHAT FILTER
// คนที่ยังไม่มียศ Member พิมพ์ข้อความปกติไม่ได้
// =====================================

client.on(Events.MessageCreate, async message => {

    // ข้ามข้อความจากบอท ข้อความใน DM และข้อความที่เป็นผลจาก slash command
    if (message.author.bot) return;
    if (!message.guild) return;
    if (message.interaction) return;

    const roleId = process.env.VERIFY_ROLE_ID?.trim();
    if (!roleId) return;

    const member = message.member;
    if (!member) return;

    // คนที่มียศ Member หรือมีสิทธิ์ Manage Messages (Admin/Mod) ข้ามได้
    if (member.roles.cache.has(roleId)) return;
    if (member.permissions.has(PermissionFlagsBits.ManageMessages)) return;

    // ลบข้อความของคนที่ยังไม่ยืนยันตัวตน
    await message.delete().catch(console.error);

    // แจ้งเตือนแล้วลบข้อความแจ้งเตือนหลัง 5 วินาที
    const warning = await message.channel.send(
        `${message.author} กรุณายืนยันตัวตนก่อนพิมพ์ข้อความ โดยพิมพ์ /giverole`
    ).catch(() => null);

    if (warning) {
        setTimeout(() => warning.delete().catch(() => {}), 5000);
    }
});
// =====================================
// LOGIN
// =====================================

if (!process.env.DISCORD_TOKEN) {
    throw new Error('DISCORD_TOKEN missing in .env');
}

client.login(process.env.DISCORD_TOKEN);
