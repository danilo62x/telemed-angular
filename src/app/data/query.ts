import type {
  Consult,
  ConsultStatus,
  DashboardMetrics,
  Doctor,
  Patient,
  QueueEntry,
  SpecialtyCount,
} from './types'
import { DOCTORS } from './mock'

// ---- Patients -----------------------------------------------------------

export function searchPatients(list: Patient[], query: string): Patient[] {
  const q = query.trim().toLowerCase()
  if (!q) return list
  return list.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q)
  )
}

export interface PatientFilters {
  query?: string
  sex?: string
  city?: string
}

export function filterPatients(list: Patient[], f: PatientFilters): Patient[] {
  let out = list
  if (f.query) out = searchPatients(out, f.query)
  if (f.sex) out = out.filter((p) => p.sex === f.sex)
  if (f.city) out = out.filter((p) => p.city === f.city)
  return out
}

export interface Page<T> {
  rows: T[]
  page: number
  pageCount: number
  total: number
  pageSize: number
}

export function paginate<T>(list: T[], page: number, pageSize: number): Page<T> {
  const total = list.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), pageCount)
  const start = (safePage - 1) * pageSize
  return { rows: list.slice(start, start + pageSize), page: safePage, pageCount, total, pageSize }
}

// ---- Consults -----------------------------------------------------------

export function isToday(iso: string): boolean {
  const d = new Date(iso)
  const now = new Date()
  return d.toDateString() === now.toDateString()
}

export function isThisWeek(iso: string): boolean {
  const d = new Date(iso)
  const now = new Date()
  const start = new Date(now)
  start.setDate(now.getDate() - now.getDay())
  start.setHours(0, 0, 0, 0)
  const end = new Date(start)
  end.setDate(start.getDate() + 7)
  return d >= start && d < end
}

export function todayConsults(list: Consult[]): Consult[] {
  return list
    .filter((c) => isToday(c.datetime))
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
}

export function upcomingConsults(list: Consult[], limit = 5): Consult[] {
  const now = Date.now()
  return list
    .filter((c) => +new Date(c.datetime) >= now && c.status !== 'cancelled')
    .sort((a, b) => +new Date(a.datetime) - +new Date(b.datetime))
    .slice(0, limit)
}

export interface ConsultFilters {
  query?: string
  status?: string
  type?: string
  doctorId?: number | null
}

export function filterConsults(
  list: Consult[],
  f: ConsultFilters,
  patientNameOf: (id: number) => string
): Consult[] {
  let out = list
  if (f.query) {
    const q = f.query.trim().toLowerCase()
    out = out.filter(
      (c) => patientNameOf(c.patientId).toLowerCase().includes(q) || c.reason.toLowerCase().includes(q)
    )
  }
  if (f.status) out = out.filter((c) => c.status === f.status)
  if (f.type) out = out.filter((c) => c.type === f.type)
  if (f.doctorId) out = out.filter((c) => c.doctorId === f.doctorId)
  return out
}

export function consultsByStatus(list: Consult[], status: ConsultStatus): Consult[] {
  return list.filter((c) => c.status === status)
}

// ---- Queue --------------------------------------------------------------

/** Whole minutes a patient has been waiting in the queue. */
export function waitMinutes(enteredAt: string): number {
  return Math.max(0, Math.round((Date.now() - new Date(enteredAt).getTime()) / 60000))
}

/** Queue ordered by priority first, then longest wait. */
export function queueOrdered(queue: QueueEntry[]): QueueEntry[] {
  return [...queue].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority === 'priority' ? -1 : 1
    return +new Date(a.enteredAt) - +new Date(b.enteredAt)
  })
}

// ---- Patient history ----------------------------------------------------

export function patientHistory(consults: Consult[], patientId: number): Consult[] {
  return consults
    .filter((c) => c.patientId === patientId)
    .sort((a, b) => +new Date(b.datetime) - +new Date(a.datetime))
}

// ---- Lookups ------------------------------------------------------------

export function doctorName(id: number): string {
  return DOCTORS.find((d) => d.id === id)?.name ?? '—'
}

export function doctorsBySpecialty(specialtyId: string): Doctor[] {
  return DOCTORS.filter((d) => d.specialtyId === specialtyId)
}

export function onlineDoctors(): Doctor[] {
  return DOCTORS.filter((d) => d.online)
}

// ---- Dashboard metrics --------------------------------------------------

export function computeMetrics(consults: Consult[], queue: QueueEntry[]): DashboardMetrics {
  const today = todayConsults(consults)
  const week = consults.filter((c) => isThisWeek(c.datetime))
  const done = consults.filter((c) => c.status === 'completed' && c.duration > 0)
  const avg = done.length ? Math.round(done.reduce((s, c) => s + c.duration, 0) / done.length) : 0
  return {
    consultsToday: today.length,
    consultsWeek: week.length,
    inQueue: queue.length,
    avgDuration: avg,
    revenue: 148000,
    rating: 4.8,
  }
}

/** Consult count grouped by the attending doctor's specialty. */
export function consultsBySpecialty(consults: Consult[]): SpecialtyCount[] {
  const counts = new Map<string, number>()
  for (const c of consults) {
    const sp = DOCTORS.find((d) => d.id === c.doctorId)?.specialtyId
    if (!sp) continue
    counts.set(sp, (counts.get(sp) ?? 0) + 1)
  }
  return Array.from(counts.entries())
    .map(([specialtyId, count]) => ({ specialtyId, count }))
    .sort((a, b) => b.count - a.count)
}

// ---- Age helper re-exported for convenience -----------------------------
export { age } from '@app/lib/format'
