/**
 * ربات AFK برای ماینکرفت (Mineflayer)
 * وظیفه: وصل شدن به سرور مثل یه پلیر واقعی و حرکت دوره‌ای
 * تا سرور idle/آفلاین نشه.
 *
 * نصب:
 *   npm install mineflayer
 *
 * اجرا:
 *   node afk-bot.js
 */

const mineflayer = require('mineflayer');

// ================== تنظیمات ==================
// این مقادیر رو می‌تونی از پنل Railway (بخش Variables) ست کنی
// بدون اینکه نیازی به ویرایش این فایل باشه
const CONFIG = {
  host: process.env.MC_HOST || 'YOUR_SERVER_IP',
  port: parseInt(process.env.MC_PORT || '55575'),
  username: process.env.MC_USERNAME || 'AFK_Bot',
  version: process.env.MC_VERSION || '1.21.1',
  moveIntervalMinutes: parseFloat(process.env.MOVE_INTERVAL_MIN || '1'),
  reconnectDelaySeconds: parseInt(process.env.RECONNECT_DELAY_SEC || '15'),
};
// ===============================================

function startBot() {
  const bot = mineflayer.createBot({
    host: CONFIG.host,
    port: CONFIG.port,
    username: CONFIG.username,
    version: CONFIG.version,
  });

  let moveTimer = null;

  bot.on('spawn', () => {
    console.log(`[✓] وصل شد و وارد دنیا شد به عنوان ${CONFIG.username}`);

    // هر X دقیقه یک حرکت کوچیک انجام بده (چرخش + یک جهش)
    moveTimer = setInterval(() => {
      try {
        // چرخش تصادفی نگاه
        const yaw = Math.random() * Math.PI * 2;
        const pitch = (Math.random() - 0.5) * 0.5;
        bot.look(yaw, pitch, true);

        // یک جهش کوتاه
        bot.setControlState('jump', true);
        setTimeout(() => bot.setControlState('jump', false), 500);

        console.log(`[~] حرکت انجام شد - ${new Date().toLocaleTimeString('fa-IR')}`);
      } catch (err) {
        console.log('[!] خطا در حرکت:', err.message);
      }
    }, CONFIG.moveIntervalMinutes * 60 * 1000);
  });

  bot.on('kicked', (reason) => {
    console.log('[✗] از سرور کیک شد:', reason);
  });

  bot.on('error', (err) => {
    console.log('[✗] خطا:', err.message);
  });

  bot.on('end', () => {
    console.log(`[…] اتصال قطع شد. تلاش مجدد بعد از ${CONFIG.reconnectDelaySeconds} ثانیه...`);
    if (moveTimer) clearInterval(moveTimer);
    setTimeout(startBot, CONFIG.reconnectDelaySeconds * 1000);
  });
}

startBot();
