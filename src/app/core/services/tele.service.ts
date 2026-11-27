import { Injectable, effect, signal } from '@angular/core';
import {
  CHAT_MESSAGES,
  CONSULTS,
  DOCTORS,
  PATIENTS,
  PRESCRIPTIONS,
  QUEUE,
} from '@app/data/mock';
import { SPECIALTIES } from '@app/data/specialties';
import type {
  ChatMessage,
  Consult,
  ConsultStatus,
  Doctor,
  Patient,
  Prescription,
  PrescriptionDrug,
  QueueEntry,
  Specialty,
} from '@app/data/types';

/** Persisted clinical note draft, keyed by consult id. */
export type NoteDrafts = Record<number, string>;

/** Persisted consult-list filters. */
export interface ConsultFilterState {
  status: string;
  type: string;
}

const STORAGE_KEY = 'tm-tele';

interface Persisted {
  consults: Consult[];
  queue: QueueEntry[];
  prescriptions: Prescription[];
  messages: ChatMessage[];
  consultFilters: ConsultFilterState;
  noteDrafts: NoteDrafts;
}

function defaults(): Persisted {
  return {
    consults: CONSULTS,
    queue: QUEUE,
    prescriptions: PRESCRIPTIONS,
    messages: CHAT_MESSAGES,
    consultFilters: { status: '', type: '' },
    noteDrafts: {},
  };
}

function load(): Persisted {
  const fallback = defaults();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: Partial<Persisted> } & Partial<Persisted>;
      const s = parsed.state ?? parsed;
      return { ...fallback, ...s };
    }
  } catch {}
  return fallback;
}

let seq = 5000;
const nextId = () => ++seq;

/** Generate a demo digital-prescription validation code. */
function genValidationCode(): string {
  const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TM-${part()}-${new Date().getFullYear()}`;
}

@Injectable({ providedIn: 'root' })
export class TeleService {
  private initial = load();

  // Static reference data
  readonly doctors = signal<Doctor[]>(DOCTORS);
  readonly specialties = signal<Specialty[]>(SPECIALTIES);
  readonly patients = signal<Patient[]>(PATIENTS);

  // Persisted mutable data
  readonly consults = signal<Consult[]>(this.initial.consults);
  readonly queue = signal<QueueEntry[]>(this.initial.queue);
  readonly prescriptions = signal<Prescription[]>(this.initial.prescriptions);
  readonly messages = signal<ChatMessage[]>(this.initial.messages);

  // Persisted UI / drafts
  readonly consultFilters = signal<ConsultFilterState>(this.initial.consultFilters);
  /** clinical note drafts keyed by consultId */
  readonly noteDrafts = signal<NoteDrafts>(this.initial.noteDrafts);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            consults: this.consults(),
            queue: this.queue(),
            prescriptions: this.prescriptions(),
            messages: this.messages(),
            consultFilters: this.consultFilters(),
            noteDrafts: this.noteDrafts(),
          })
        );
      } catch {}
    });
  }

  // ---- Consult lifecycle ------------------------------------------------
  setConsultStatus(id: number, status: ConsultStatus, duration?: number) {
    this.consults.update((arr) =>
      arr.map((c) => (c.id === id ? { ...c, status, duration: duration ?? c.duration } : c))
    );
  }

  /** Move a scheduled/waiting consult into `in_progress`. */
  startConsult(id: number) {
    this.consults.update((arr) => arr.map((c) => (c.id === id ? { ...c, status: 'in_progress' } : c)));
    // remove from the waiting queue if present
    this.queue.update((arr) => arr.filter((q) => q.consultId !== id));
  }

  /** End an in-progress consult, recording its duration. */
  endConsult(id: number, durationMinutes: number) {
    this.consults.update((arr) =>
      arr.map((c) => (c.id === id ? { ...c, status: 'completed', duration: durationMinutes } : c))
    );
  }

  // ---- Queue ------------------------------------------------------------
  /** Pull the next (or a specific) waiting patient from the queue into the room. */
  callNext(queueId?: number): QueueEntry | null {
    const queue = this.queue();
    const ordered = [...queue].sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === 'priority' ? -1 : 1;
      return +new Date(a.enteredAt) - +new Date(b.enteredAt);
    });
    const entry = queueId != null ? queue.find((q) => q.id === queueId) ?? null : ordered[0] ?? null;
    if (!entry) return null;
    this.queue.update((arr) => arr.filter((q) => q.id !== entry.id));
    this.consults.update((arr) =>
      arr.map((c) => (c.id === entry.consultId ? { ...c, status: 'in_progress' } : c))
    );
    return entry;
  }

  // ---- Prescriptions ----------------------------------------------------
  addPrescription(p: {
    patientId: number;
    doctorId: number;
    consultId: number | null;
    drugs: PrescriptionDrug[];
    notes: string;
  }): Prescription {
    const id = nextId();
    const prescription: Prescription = {
      ...p,
      id,
      date: new Date().toISOString(),
      validationCode: genValidationCode(),
    };
    this.prescriptions.update((arr) => [prescription, ...arr]);
    return prescription;
  }

  // ---- Notes (autosaved drafts) -----------------------------------------
  setNoteDraft(consultId: number, text: string) {
    this.noteDrafts.update((all) => ({ ...all, [consultId]: text }));
  }

  getNoteDraft(consultId: number): string {
    return this.noteDrafts()[consultId] ?? '';
  }

  // ---- Chat -------------------------------------------------------------
  sendChatMessage(consultId: number, sender: 'doctor' | 'patient', text: string): ChatMessage {
    const msg: ChatMessage = { id: nextId(), consultId, sender, text, at: new Date().toISOString() };
    this.messages.update((arr) => [...arr, msg]);
    return msg;
  }

  messagesFor(consultId: number): ChatMessage[] {
    return this.messages()
      .filter((m) => m.consultId === consultId)
      .sort((a, b) => +new Date(a.at) - +new Date(b.at));
  }

  // ---- Filters ----------------------------------------------------------
  setConsultFilters(patch: Partial<ConsultFilterState>) {
    this.consultFilters.update((f) => ({ ...f, ...patch }));
  }

  reset() {
    const d = defaults();
    this.consults.set(d.consults);
    this.queue.set(d.queue);
    this.prescriptions.set(d.prescriptions);
    this.messages.set(d.messages);
    this.consultFilters.set(d.consultFilters);
    this.noteDrafts.set(d.noteDrafts);
  }
}
