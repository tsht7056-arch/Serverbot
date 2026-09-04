/**
 * راه‌انداز چند بات هم‌زمان (برای شوخی جمعی با دوستان)
 * هر بات با یه اسم متفاوت (Yuta_1, Yuta_2, ...) وصل می‌شه.
 * برای جلوگیری از کرش سرور، اتصال‌ها پله‌ای (staggered) انجام می‌شه.
 *
 * نصب: npm install mineflayer
 * اجرا: node multi-bot.js
 */

const mineflayer = require('mineflayer');

const CONFIG = {
  host: process.env.MC_HOST || 'YOUR_SERVER_IP',
  port: parseInt(process.env.MC_PORT || '55575'),
  version: process.env.MC_VERSION || '1.21.1',
  authPassword: process.env.MC_AUTH_PASSWORD || '',
  moveRadius: parseFloat(process.env.MOVE_RADIUS || '10'),
  moveIntervalMinutes: parseFloat(process.env.MOVE_INTERVAL_MIN || '1'),
  reconnectDelaySeconds: parseInt(process.env.RECONNECT_DELAY_SEC || '15'),

  // تعداد بات‌ها
  botCount: parseInt(process.env.BOT_COUNT || '200'),
  // پیشوند اسم (هر بات: PREFIX_1, PREFIX_2, ...)
  usernamePrefix: process.env.BOT_USERNAME_PREFIX || 'Yuta',
  // فاصله زمانی بین وصل شدن هر بات (میلی‌ثانیه) - برای جلوگیری از فشار ناگهانی روی سرور
  joinDelayMs: parseInt(process.env.JOIN_DELAY_MS || '800'),
};

function startBot(username) {
  const bot = mineflayer.createBot({
    host: CONFIG.host,
    port: CONFIG.port,
    username,
    version: CONFIG.version,
  });

  let moveTimer = null;
  let authSent = false;
  let homePos = null;

  function trySendAuth() {
    if (!CONFIG.authPassword || authSent) return;
    authSent = true;
    setTimeout(() => {
      bot.chat(`/register ${CONFIG.authPassword} ${CONFIG.authPassword}`);
    }, 1500);
    setTimeout(() => {
      bot.chat(`/login ${CONFIG.authPassword}`);
    }, 3500);
  }

  bot.on('login', () => trySendAuth());

  bot.on('spawn', () => {
    console.log(`[✓] ${username} وصل شد`);
    trySendAuth();

    if (!homePos) {
      homePos = bot.entity.position.clone();
    }

    moveTimer = setInterval(() => {
      try {
        const pos = bot.entity.position;
        const dx = pos.x - homePos.x;
        const dz = pos.z - homePos.z;
        const distFromHome = Math.sqrt(dx * dx + dz * dz);

        let yaw;
        if (distFromHome >= CONFIG.moveRadius) {
          yaw = Math.atan2(-dx, -dz);
        } else {
          yaw = Math.random() * Math.PI * 2;
        }
        const pitch = (Math.random() - 0.5) * 0.5;
        bot.look(yaw, pitch, true);

        bot.setControlState('forward', true);
        setTimeout(() => bot.setControlState('forward', false), 600);
      } catch (err) {
        // نادیده گرفتن خطاهای جزئی حرکت
      }
    }, CONFIG.moveIntervalMinutes * 60 * 1000);
  });

  bot.on('kicked', (reason) => {
    console.log(`[✗] ${username} کیک شد:`, reason);
  });

  bot.on('error', (err) => {
    console.log(`[✗] ${username} خطا:`, err.message);
  });

  bot.on('end', () => {
    if (moveTimer) clearInterval(moveTimer);
    setTimeout(() => startBot(username), CONFIG.reconnectDelaySeconds * 1000);
  });
}

// راه‌اندازی پله‌ای همه بات‌ها
console.log(`[i] شروع اتصال ${CONFIG.botCount} بات با فاصله ${CONFIG.joinDelayMs}ms...`);
for (let i = 1; i <= CONFIG.botCount; i++) {
  const username = `${CONFIG.usernamePrefix}_${i}`;
  setTimeout(() => startBot(username), i * CONFIG.joinDelayMs);
}
