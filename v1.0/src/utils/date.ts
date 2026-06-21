export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function nowTime(date = new Date()) {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function monthKey(date: string) {
  return date.slice(0, 7);
}

export function formatMonthLabel(month: string) {
  const [year, value] = month.split("-");
  return `${year}年${Number(value)}月`;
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
  const [, month, day] = date.split("-");
  const week = ["日", "一", "二", "三", "四", "五", "六"][new Date(date).getDay()];
  return `${Number(month)}月${Number(day)}日 星期${week}`;
}
