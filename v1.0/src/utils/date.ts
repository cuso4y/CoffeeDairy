export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function nowTime(date = new Date()) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function isDateKey(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= new Date(year, month, 0).getDate();
}

export function isTimeKey(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return false;
  const [, hourText, minuteText] = match;
  const hour = Number(hourText);
  const minute = Number(minuteText);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

export function monthKey(date: string) {
  return date.slice(0, 7);
}

export function formatMonthLabel(month: string) {
  const [year, value] = month.split("-");
  if (!/^\d{4}$/.test(year) || !/^\d{2}$/.test(value)) return "日期未设置";
  const monthValue = Number(value);
  if (monthValue < 1 || monthValue > 12) return "日期未设置";
  return `${year}年${monthValue}月`;
}

export function addMonths(month: string, amount: number) {
  const [year, value] = month.split("-").map(Number);
  const next = new Date(year, value - 1 + amount, 1);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`;
}

export function daysInMonth(month: string) {
  const [year, value] = month.split("-").map(Number);
  return new Date(year, value, 0).getDate();
}

export function leadingWeekday(month: string) {
  const [year, value] = month.split("-").map(Number);
  return new Date(year, value - 1, 1).getDay();
}

export function dateLabel(date: string) {
  if (!isDateKey(date)) return "日期未设置";
  const [, month, day] = date.split("-");
  const week = ["日", "一", "二", "三", "四", "五", "六"][new Date(date).getDay()];
  return `${Number(month)}月${Number(day)}日 星期${week}`;
}
