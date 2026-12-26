export function getJibawStatus(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Casablanca',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const hour = Number(parts.find(p => p.type === 'hour')?.value || 0)
  const minute = Number(parts.find(p => p.type === 'minute')?.value || 0)
  const nowMinutes = hour * 60 + minute

  const openMinutes = 9 * 60
  const closeMinutes = 2 * 60

  const isOpen = nowMinutes >= openMinutes || nowMinutes < closeMinutes

  return {
    isOpen,
    openLabel: '09:00',
    closeLabel: '02:00',
    message: isOpen
      ? 'خدامين دابا حتى 02:00 د الليل'
      : 'حنا مسدودين دابا، كنفتحو مع 09:00. تقدر تخلي الطلب ديالك وغادي نعيطو ليك ملي نفتحو.',
  }
}