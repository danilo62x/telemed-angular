import type { Specialty } from './types'

/** Specialties offered for teleconsultation. */
export const SPECIALTIES: Specialty[] = [
  { id: 'general', nameKey: 'general', icon: 'stethoscope', color: '#12b76a' },
  { id: 'cardiology', nameKey: 'cardiology', icon: 'heart-pulse', color: '#f04438' },
  { id: 'pediatrics', nameKey: 'pediatrics', icon: 'syringe', color: '#0ba5ec' },
  { id: 'dermatology', nameKey: 'dermatology', icon: 'user-md', color: '#f79009' },
  { id: 'psychiatry', nameKey: 'psychiatry', icon: 'message-circle', color: '#9333ea' },
  { id: 'nutrition', nameKey: 'nutrition', icon: 'activity', color: '#ee46bc' },
  { id: 'endocrinology', nameKey: 'endocrinology', icon: 'flask', color: '#7592ff' },
  { id: 'gynecology', nameKey: 'gynecology', icon: 'heart-pulse', color: '#465fff' },
]

export function getSpecialty(id: string): Specialty {
  return SPECIALTIES.find((s) => s.id === id) ?? SPECIALTIES[0]
}
