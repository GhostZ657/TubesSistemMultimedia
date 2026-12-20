const TZ = 'Asia/Jakarta'

export const cn = (...a) => a.filter(Boolean).join(' ')

export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ })

export const fmtTime = (iso) =>
  new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }).replace('.', ':')

export const fmtDateTime = (iso) => `${fmtDate(iso)}, ${fmtTime(iso)} WIB`

export const plusMin = (iso, m) => new Date(new Date(iso).getTime() + m * 60000).toISOString()

export const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, '')}`
