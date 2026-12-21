export function hourlySlots(open: string, close: string) {
  const start = parseInt(open.split(":")[0]);
  const end = parseInt(close.split(":")[0]);
  const slots: string[] = [];
  for (let h = start; h < end; h++) slots.push(`${String(h).padStart(2, "0")}:00`);
  return slots;
}