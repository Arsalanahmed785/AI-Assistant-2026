const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { puter } = require('@heyputer/puter.js');
require('dotenv').config({ path: './ai.env' });

// ============================================
// 🤖 PUTER AI SETUP (100% Free + Unlimited)
// ============================================
// Puter.js requires browser context for user auth.
// For server-side, we use the CDN version.
// The user will authenticate through the browser.

const TEST_NUMBERS = process.env.TEST_NUMBERS.split(',').map(n => n.trim());

// Generate all formats
function generateAllFormats(numbers) {
    const formats = [];
    numbers.forEach(num => {
        formats.push(num);
        if (num.startsWith('0')) {
            formats.push(num.substring(1));
            formats.push('92' + num.substring(1));
        }
    });
    return [...new Set(formats)];
}

let ALLOWED_SENDERS = generateAllFormats(TEST_NUMBERS);

const LID_IDS = [
    '21209152512216',
    '197642248294653',
    '43525852893189',
];

LID_IDS.forEach(lid => {
    ALLOWED_SENDERS.push(lid);
    ALLOWED_SENDERS.push(lid + '@lid');
});

ALLOWED_SENDERS = [...new Set(ALLOWED_SENDERS)];

console.log('========================================');
console.log('🤖 Arsalan Assistant');
console.log('👤 Created by: Arsalan');
console.log('🧠 Powered by: Puter AI (Free + Unlimited)');
console.log('========================================');
console.log('📋 Allowed Numbers:');
TEST_NUMBERS.forEach(num => console.log(`   ✅ ${num}`));
console.log(`📋 Total Formats Mapped: ${ALLOWED_SENDERS.length}`);
console.log('========================================\n');

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: { headless: true, args: ['--no-sandbox'] }
});

client.on('qr', (qr) => {
    console.log('📱 Scan QR Code:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ Bot Ready!\n');
});

// ============================================
// 📩 MESSAGE HANDLER (with Puter AI)
// ============================================
client.on('message', async (message) => {
    try {
        if (message.fromMe) return;
        
        const sender = message.from;
        const content = message.body;
        
        console.log(`📩 From: ${sender}`);
        console.log(`📝 Message: ${content}`);
        
        // Check allowed
        let isAllowed = false;
        if (ALLOWED_SENDERS.includes(sender) || ALLOWED_SENDERS.includes(sender.split('@')[0])) {
            isAllowed = true;
        }
        
        if (!isAllowed) {
            const extracted = sender.match(/\d+/g) || [];
            for (const ext of extracted) {
                if (ALLOWED_SENDERS.includes(ext)) {
                    isAllowed = true;
                    break;
                }
            }
        }
        
        if (!isAllowed) {
            console.log(`⛔ IGNORED\n`);
            return;
        }
        
        console.log(`✅ ALLOWED! Generating reply...`);
        
        let reply = "";
        
        try {
            // 🔥 PUTER AI - FREE + UNLIMITED (Node.js compatible)
            // Puter supports server-side usage with user authentication
            // For now, we use the model with the Puter SDK
            const result = await puter.ai.chat(
                content,
                { 
                    model: 'gpt-4o-mini',  // Or any model you prefer
                    temperature: 0.7,
                    max_tokens: 150,
                    stream: false
                }
            );
            reply = result.message?.content || result;
        } catch (aiError) {
            console.log(`⚠️ AI Error: ${aiError.message}`);
            
            // Fallback replies
            const fallbacks = [
                "🤖 Arsalan Assistant here! Got your message! 😊",
                "📱 Thanks for your message! I'll respond soon! 🚀",
                "💬 Your message received! Working on it! ✨",
                "🙏 Thanks for contacting Arsalan Assistant!"
            ];
            reply = fallbacks[Math.floor(Math.random() * fallbacks.length)];
        }
        
        await message.reply(reply);
        console.log(`✅ Reply sent: ${reply.substring(0, 60)}...\n`);
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}\n`);
    }
});

client.initialize();
console.log('🔄 Connecting...\n');