import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

// lê direto do process.env porque o helper também roda no client, onde o
// env.ts (com DATABASE_URL) não pode ser importado; o env.ts valida no boot
const timeZone = process.env.NEXT_PUBLIC_TIMEZONE

const formatDate = (date: dayjs.ConfigType, template = 'MMM D, YYYY') =>
  dayjs(date).tz(timeZone).format(template)

const formatDateTime = (
  date: dayjs.ConfigType,
  template = 'MMM D, YYYY HH:mm',
) => dayjs(date).tz(timeZone).format(template)

// data pura 'YYYY-MM-DD' (build date, security patch): sem fuso, senão pode
// mostrar o dia anterior
const formatDay = (day: string, template = 'MMM D, YYYY') =>
  dayjs(day).format(template)

export { dayjs, formatDate, formatDateTime, formatDay }
