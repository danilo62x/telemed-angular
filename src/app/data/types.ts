// Domain model for the Telemedicine template. Human-readable labels render via
// i18n keys (statuses, consult types, specialties); raw values (names, notes,
// medication text, numbers) live in the mock data and stores directly.

export type Sex = 'male' | 'female'

export interface Specialty {
  /** stable id used to relate doctors / consults and i18n description keys */
  id: string
  /** i18n key suffix under `specialties.items.<id>` */
  nameKey: string
  icon: string
  /** accent color hex for cards / charts */
  color: string
}

export interface Doctor {
  id: number
  name: string
  photo: string
  /** specialty id (see SPECIALTIES) */
  specialtyId: string
  crm: string
  bio: string
  /** doctor currently available for teleconsultation */
  online: boolean
  /** average patient rating, 0–5 */
  rating: number
  /** years of experience */
  experience: number
}

export interface Patient {
  id: number
  name: string
  photo: string
  birthdate: string // ISO date
  sex: Sex
  phone: string
  email: string
  city: string
  /** total past teleconsultations */
  teleconsults: number
  /** last teleconsultation ISO date (empty when never) */
  lastConsult: string
  createdAt: string
}

/** Type of teleconsultation. `return` = follow-up (retorno). */
export type ConsultType = 'video' | 'return'
/** Lifecycle: scheduled → waiting (na fila) → in_progress → completed | cancelled */
export type ConsultStatus = 'scheduled' | 'waiting' | 'in_progress' | 'completed' | 'cancelled'

export interface Consult {
  id: number
  patientId: number
  doctorId: number
  /** ISO date/time of the scheduled slot */
  datetime: string
  type: ConsultType
  status: ConsultStatus
  /** chief complaint / reason */
  reason: string
  /** consultation length in minutes (0 until completed) */
  duration: number
}

export interface QueueEntry {
  id: number
  consultId: number
  patientId: number
  doctorId: number
  /** ISO timestamp the patient entered the waiting room */
  enteredAt: string
  /** chief complaint shown in the queue row */
  reason: string
  /** triage priority */
  priority: 'normal' | 'priority'
}

export interface PrescriptionDrug {
  name: string
  /** posology, e.g. "1 cp 8/8h" */
  dosage: string
  /** duration, e.g. "7 dias" */
  duration: string
}

export interface Prescription {
  id: number
  patientId: number
  doctorId: number
  /** related consult, when issued during a teleconsultation */
  consultId: number | null
  date: string
  drugs: PrescriptionDrug[]
  notes: string
  /** digital validation code patients use to redeem the prescription */
  validationCode: string
}

export interface ChatMessage {
  id: number
  consultId: number
  /** who sent it */
  sender: 'doctor' | 'patient'
  text: string
  /** ISO timestamp */
  at: string
}

export interface SpecialtyCount {
  specialtyId: string
  count: number
}

export interface DashboardMetrics {
  /** consultations scheduled/handled today */
  consultsToday: number
  /** consultations this week */
  consultsWeek: number
  /** patients currently in the waiting queue */
  inQueue: number
  /** average consultation duration, minutes */
  avgDuration: number
  /** revenue this month */
  revenue: number
  /** average patient rating, 0–5 */
  rating: number
}
