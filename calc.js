'use strict';

const BE_OFFSET = 543;
const MIN_CE_YEAR = 1900;
const MAX_CE_YEAR = 2200;

const THAI_MONTHS = Object.freeze([
  { num: 1, th: 'มกราคม', abbr: 'ม.ค.', en: 'January', enShort: 'Jan', days: 31, suffix: 'khom' },
  { num: 2, th: 'กุมภาพันธ์', abbr: 'ก.พ.', en: 'February', enShort: 'Feb', days: 28, suffix: 'phan' },
  { num: 3, th: 'มีนาคม', abbr: 'มี.ค.', en: 'March', enShort: 'Mar', days: 31, suffix: 'khom' },
  { num: 4, th: 'เมษายน', abbr: 'เม.ย.', en: 'April', enShort: 'Apr', days: 30, suffix: 'yon' },
  { num: 5, th: 'พฤษภาคม', abbr: 'พ.ค.', en: 'May', enShort: 'May', days: 31, suffix: 'khom' },
  { num: 6, th: 'มิถุนายน', abbr: 'มิ.ย.', en: 'June', enShort: 'Jun', days: 30, suffix: 'yon' },
  { num: 7, th: 'กรกฎาคม', abbr: 'ก.ค.', en: 'July', enShort: 'Jul', days: 31, suffix: 'khom' },
  { num: 8, th: 'สิงหาคม', abbr: 'ส.ค.', en: 'August', enShort: 'Aug', days: 31, suffix: 'khom' },
  { num: 9, th: 'กันยายน', abbr: 'ก.ย.', en: 'September', enShort: 'Sep', days: 30, suffix: 'yon' },
  { num: 10, th: 'ตุลาคม', abbr: 'ต.ค.', en: 'October', enShort: 'Oct', days: 31, suffix: 'khom' },
  { num: 11, th: 'พฤศจิกายน', abbr: 'พ.ย.', en: 'November', enShort: 'Nov', days: 30, suffix: 'yon' },
  { num: 12, th: 'ธันวาคม', abbr: 'ธ.ค.', en: 'December', enShort: 'Dec', days: 31, suffix: 'khom' }
]);

const THAI_WEEKDAYS = Object.freeze([
  { th: 'วันอาทิตย์', abbr: 'อา.', en: 'Sunday' },
  { th: 'วันจันทร์', abbr: 'จ.', en: 'Monday' },
  { th: 'วันอังคาร', abbr: 'อ.', en: 'Tuesday' },
  { th: 'วันพุธ', abbr: 'พ.', en: 'Wednesday' },
  { th: 'วันพฤหัสบดี', abbr: 'พฤ.', en: 'Thursday' },
  { th: 'วันศุกร์', abbr: 'ศ.', en: 'Friday' },
  { th: 'วันเสาร์', abbr: 'ส.', en: 'Saturday' }
]);

function clampInt(value, min, max, fallback) {
  const n = Math.trunc(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function isLeapYear(ceYear) {
  const y = Math.trunc(Number(ceYear));
  if (!Number.isFinite(y)) return false;
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}

function daysInMonth(ceYear, month) {
  const m = clampInt(month, 1, 12, 1);
  if (m === 2) return isLeapYear(ceYear) ? 29 : 28;
  return THAI_MONTHS[m - 1].days;
}

function beToCe(beYear) {
  return Math.trunc(Number(beYear)) - BE_OFFSET;
}

function ceToBe(ceYear) {
  return Math.trunc(Number(ceYear)) + BE_OFFSET;
}

function resolveCeYear(year, era) {
  const raw = Math.trunc(Number(year));
  if (!Number.isFinite(raw)) return 2026;
  const ce = era === 'be' ? raw - BE_OFFSET : raw;
  return Math.max(MIN_CE_YEAR, Math.min(MAX_CE_YEAR, ce));
}

function normalizeDateInput(input = {}) {
  const era = input.era === 'ce' ? 'ce' : 'be';
  const defaultYear = era === 'be' ? 2569 : 2026;
  const ceYear = resolveCeYear(input.year ?? defaultYear, era);
  const beYear = ceToBe(ceYear);
  const month = clampInt(input.month ?? 1, 1, 12, 1);
  const maxDay = daysInMonth(ceYear, month);
  const day = clampInt(input.day ?? 1, 1, maxDay, 1);
  return { era, ceYear, beYear, month, day, maxDay };
}

function convertDate(input = {}) {
  const norm = normalizeDateInput(input);
  const { era, ceYear, beYear, month, day, maxDay } = norm;
  const mInfo = THAI_MONTHS[month - 1];
  const utc = new Date(Date.UTC(ceYear, month - 1, day));
  const weekdayIndex = utc.getUTCDay();
  const wInfo = THAI_WEEKDAYS[weekdayIndex];
  const leap = isLeapYear(ceYear);

  return {
    era,
    beYear,
    ceYear,
    month,
    day,
    maxDay,
    isLeap: leap,
    weekdayIndex,
    thWeekday: wInfo.th,
    thWeekdayAbbr: wInfo.abbr,
    enWeekday: wInfo.en,
    thMonth: mInfo.th,
    thMonthAbbr: mInfo.abbr,
    enMonth: mInfo.en,
    enMonthShort: mInfo.enShort,
    thDateFull: `${day} ${mInfo.th} พ.ศ. ${beYear}`,
    thDateShort: `${day} ${mInfo.abbr} ${beYear}`,
    enDateFull: `${day} ${mInfo.en} ${ceYear}`,
    enDateShort: `${day} ${mInfo.enShort} ${ceYear}`,
    numericBE: `${pad2(day)}/${pad2(month)}/${beYear}`,
    numericCE: `${pad2(day)}/${pad2(month)}/${ceYear}`,
    isoDate: `${ceYear}-${pad2(month)}-${pad2(day)}`,
    pre1941Note: ceYear < 1941 && month <= 3
  };
}

function toUtcMs(ceYear, month, day) {
  return Date.UTC(ceYear, month - 1, day);
}

function defaultRefDate() {
  const now = new Date();
  return {
    ceYear: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate()
  };
}

function evaluateAgeAndMilestones(birthInput = {}, refInput = defaultRefDate()) {
  const birth = normalizeDateInput({
    era: birthInput.era || 'be',
    year: birthInput.year ?? (birthInput.era === 'ce' ? 1995 : 2538),
    month: birthInput.month ?? 1,
    day: birthInput.day ?? 1
  });
  const ref = normalizeDateInput({
    era: 'ce',
    year: refInput.ceYear ?? refInput.year ?? 2026,
    month: refInput.month ?? 1,
    day: refInput.day ?? 1
  });

  const birthMs = toUtcMs(birth.ceYear, birth.month, birth.day);
  const refMs = toUtcMs(ref.ceYear, ref.month, ref.day);
  const isFuture = birthMs > refMs;

  let years = 0;
  let months = 0;
  let days = 0;

  if (!isFuture) {
    years = ref.ceYear - birth.ceYear;
    months = ref.month - birth.month;
    days = ref.day - birth.day;
    if (days < 0) {
      months -= 1;
      const prevMonth = ref.month === 1 ? 12 : ref.month - 1;
      const prevYear = ref.month === 1 ? ref.ceYear - 1 : ref.ceYear;
      const prevMonthDays = daysInMonth(prevYear, prevMonth);
      // Clamp birth day when borrowing from a shorter previous month
      days = prevMonthDays - Math.min(birth.day, prevMonthDays) + ref.day;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
  }

  // Next birthday calculation (Feb 29 birthdays celebrate on Feb 28 in non-leap years)
  let nextBdayYear = ref.ceYear;
  let bdayDay = Math.min(birth.day, daysInMonth(nextBdayYear, birth.month));
  let nextBdayMs = toUtcMs(nextBdayYear, birth.month, bdayDay);
  if (nextBdayMs < refMs) {
    nextBdayYear += 1;
    bdayDay = Math.min(birth.day, daysInMonth(nextBdayYear, birth.month));
    nextBdayMs = toUtcMs(nextBdayYear, birth.month, bdayDay);
  }
  const daysUntilBirthday = Math.round((nextBdayMs - refMs) / 86400000);

  let idStatus = 'active'; // Thai National ID Act B.E. 2554: age 7-70 (8-yr renewal on birthday)
  if (isFuture) idStatus = 'future';
  else if (years < 7) idStatus = 'under7';
  else if (years >= 70) idStatus = 'lifetime';

  return {
    birth,
    ref,
    isFuture,
    years,
    months,
    days,
    idStatus,
    reached15: !isFuture && years >= 15,
    reached18: !isFuture && years >= 18,
    reached20: !isFuture && years >= 20,
    nextBirthdayCE: `${nextBdayYear}-${pad2(birth.month)}-${pad2(bdayDay)}`,
    nextBirthdayBE: `${pad2(bdayDay)}/${pad2(birth.month)}/${ceToBe(nextBdayYear)}`,
    daysUntilBirthday
  };
}

function addMonthsUtc(ceYear, month, day, addMonths) {
  const totalMonths = (month - 1) + addMonths;
  const targetYear = ceYear + Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  const clampedDay = Math.min(day, daysInMonth(targetYear, targetMonth));
  return toUtcMs(targetYear, targetMonth, clampedDay);
}

function evaluateExpiry(expInput = {}, docType = 'passport', refInput = defaultRefDate()) {
  const type = docType === 'thaiId' ? 'thaiId' : 'passport';
  const exp = normalizeDateInput({
    era: expInput.era || 'be',
    year: expInput.year ?? (expInput.era === 'ce' ? 2030 : 2573),
    month: expInput.month ?? 1,
    day: expInput.day ?? 1
  });
  const ref = normalizeDateInput({
    era: 'ce',
    year: refInput.ceYear ?? refInput.year ?? 2026,
    month: refInput.month ?? 1,
    day: refInput.day ?? 1
  });

  const expMs = toUtcMs(exp.ceYear, exp.month, exp.day);
  const refMs = toUtcMs(ref.ceYear, ref.month, ref.day);
  const daysRemaining = Math.round((expMs - refMs) / 86400000);

  let status = 'valid';
  if (daysRemaining < 0) {
    status = 'expired';
  } else if (type === 'passport') {
    const sixMonthsOutMs = addMonthsUtc(ref.ceYear, ref.month, ref.day, 6);
    if (expMs < sixMonthsOutMs) status = 'warn';
  } else {
    // Thai National ID card allows advance renewal within 60 days prior to expiry
    if (daysRemaining <= 60) status = 'warn';
  }

  return {
    docType: type,
    exp,
    ref,
    daysRemaining,
    status,
    isoDate: `${exp.ceYear}-${pad2(exp.month)}-${pad2(exp.day)}`,
    numericBE: `${pad2(exp.day)}/${pad2(exp.month)}/${exp.beYear}`,
    numericCE: `${pad2(exp.day)}/${pad2(exp.month)}/${exp.ceYear}`
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    BE_OFFSET,
    MIN_CE_YEAR,
    MAX_CE_YEAR,
    THAI_MONTHS,
    THAI_WEEKDAYS,
    isLeapYear,
    daysInMonth,
    beToCe,
    ceToBe,
    normalizeDateInput,
    convertDate,
    evaluateAgeAndMilestones,
    evaluateExpiry
  };
}
