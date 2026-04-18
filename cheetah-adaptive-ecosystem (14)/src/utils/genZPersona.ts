/**
 * Linguistic Engine: Gen Z Slang Dictionary
 * Strategic Importance: High-engagement persona for Gen Z students.
 */

export type SlangType = 'success' | 'failure' | 'warning' | 'motivation' | 'idle';

const SLANG_MAP: Record<SlangType, string[]> = {
  success: [
    "بنازم! ابهتت +100. 🗿",
    "ترکوندی! جدی میگم، تو یه قهرمان هستی. 🔥",
    "برد بزرگ. سطح کاریت بالاست. ⚡",
    "حرکت حرفه‌ای تایید شد. همین فرمون برو جلو. 💎"
  ],
  failure: [
    "باختی سنگین. ابهت -50. 💀",
    "این واقعا یه باخت بد بود، بدون شوخی. 📉",
    "رفتار مشکوک شناسایی شد. مثل سیاهی‌لشکر نباش. 🛑",
    "عادت‌های مطالعه ضعیف. ابهتت داره میاد پایین. 🤡"
  ],
  warning: [
    "ابهتت داره میاد پایین. سیاهی‌لشکر نباش و تمرکز کن. 💀",
    "فعالیت مشکوک. یا تمرکز کن یا باخت رو قبول کن. 🤨",
    "تمرکزت کمه. قبل از اینکه رشته‌ت پاره بشه، برگرد به بازی. 📉",
    "نذار مغزت بپکه. قهرمان بمون. 🧠"
  ],
  motivation: [
    "وقتشه تمرکز کنی. استایل قهرمانی از الان شروع میشه. ⚡",
    "فقط انرژی نقش اول. بریم واسه برد. 🎬",
    "بدون شوخی، تو متفاوتی. بهشون نشون بده. 💪",
    "دارم یه برد بزرگ رو برای این پارت می‌بینم. ✨"
  ],
  idle: [
    "انرژی سیاهی‌لشکر شناسایی شد. اصلا هستی؟ 🗿",
    "نقش فرعی نباش. تمرکز کن. 🎮",
    "مغزت داره آفلاین میشه. برگرد سر کار. 🧟",
    "ابهتت داره نشت می‌کنه. پارت رو ادامه بده. 💧"
  ]
};

export const getGenZSlang = (type: SlangType): string => {
  const options = SLANG_MAP[type];
  return options[Math.floor(Math.random() * options.length)];
};

export const auraPointsFormula = (tasksW: number, delaysL: number, consistency: number) => {
  return (tasksW * 100) - (delaysL * 50) + (consistency * 20);
};
