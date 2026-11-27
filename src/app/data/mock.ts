import type {
  ChatMessage,
  Consult,
  Doctor,
  Patient,
  Prescription,
  QueueEntry,
} from './types'

// Curated Unsplash sets por tema (IDs verificados). Médicos e pacientes usam
// fotos de pessoas reais; ambientes de telemedicina usam o set medical. Determinístico.
const IMG: Record<string, string[]> = {
  medical: ['1579684385127-1ef15d508118', '1631815588090-d4bfec5b1ccb', '1559757148-5c350d0d3c56', '1576091160399-112ba8d25d1d', '1519494026892-80bbd2d6fd0d', '1504813184591-01572f98c85f', '1551190822-a9333d879b1f', '1538108149393-fbbd81895907', '1530026405186-ed1f139313f8', '1612349317150-e413f6a5b16d', '1585842378054-ee2e52f94ba2', '1543333995-a78aea2eee50'],
  people:  ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2'],
}
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }
function unsplash(id: string, w: number, h: number): string { return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format` }
/** Deterministic avatar for doctors/patients via seed string. */
const photo = (seed: number): string => { const ids = IMG.people; return unsplash(ids[imgHash(`person-${seed}`) % ids.length], 160, 160) }

// ---- Doctors ------------------------------------------------------------

export const DOCTORS: Doctor[] = [
  { id: 1, name: 'Dra. Helena Vasconcelos', photo: photo(201), specialtyId: 'general', crm: 'CRM-SP 112233', bio: 'Clínica geral com 15 anos de experiência em atendimento por telemedicina e medicina de família.', online: true, rating: 4.9, experience: 15 },
  { id: 2, name: 'Dr. Rafael Monteiro', photo: photo(202), specialtyId: 'pediatrics', crm: 'CRM-SP 223344', bio: 'Pediatra dedicado ao acompanhamento infantil remoto e à orientação de pais.', online: true, rating: 4.8, experience: 12 },
  { id: 3, name: 'Dra. Camila Andrade', photo: photo(203), specialtyId: 'dermatology', crm: 'CRM-RJ 334455', bio: 'Dermatologista especializada em teledermatologia clínica e estética.', online: false, rating: 4.7, experience: 10 },
  { id: 4, name: 'Dr. Bruno Carvalho', photo: photo(204), specialtyId: 'cardiology', crm: 'CRM-MG 445566', bio: 'Cardiologista com foco em acompanhamento à distância de hipertensão e arritmias.', online: true, rating: 4.9, experience: 18 },
  { id: 5, name: 'Dra. Patrícia Lemos', photo: photo(205), specialtyId: 'gynecology', crm: 'CRM-SP 556677', bio: 'Ginecologista e obstetra com atuação em saúde da mulher por telemedicina.', online: false, rating: 4.8, experience: 14 },
  { id: 6, name: 'Dr. Eduardo Pires', photo: photo(206), specialtyId: 'psychiatry', crm: 'CRM-RS 667788', bio: 'Psiquiatra especializado em ansiedade, depressão e terapia online.', online: true, rating: 5.0, experience: 11 },
  { id: 7, name: 'Dra. Marina Teixeira', photo: photo(207), specialtyId: 'nutrition', crm: 'CRN-SP 778899', bio: 'Nutricionista clínica com acompanhamento nutricional remoto e personalizado.', online: true, rating: 4.6, experience: 8 },
  { id: 8, name: 'Dr. Felipe Nogueira', photo: photo(208), specialtyId: 'endocrinology', crm: 'CRM-PR 889900', bio: 'Endocrinologista com ênfase em diabetes e distúrbios metabólicos à distância.', online: false, rating: 4.7, experience: 13 },
]

export function doctorById(id: number): Doctor | undefined {
  return DOCTORS.find((d) => d.id === id)
}

// ---- Patients (with teleconsult history) --------------------------------

export const PATIENTS: Patient[] = [
  { id: 1, name: 'Mariana Alves', photo: photo(1), birthdate: '1985-03-14', sex: 'female', phone: '+55 11 98123-4501', email: 'mariana.alves@email.com', city: 'São Paulo, SP', teleconsults: 7, lastConsult: '2025-05-20', createdAt: '2022-01-10' },
  { id: 2, name: 'Carlos Eduardo Lima', photo: photo(2), birthdate: '1972-08-22', sex: 'male', phone: '+55 11 99876-2231', email: 'carlos.lima@email.com', city: 'Campinas, SP', teleconsults: 12, lastConsult: '2025-05-18', createdAt: '2021-11-05' },
  { id: 3, name: 'Juliana Costa', photo: photo(3), birthdate: '1990-12-02', sex: 'female', phone: '+55 21 98555-7788', email: 'juliana.costa@email.com', city: 'Rio de Janeiro, RJ', teleconsults: 3, lastConsult: '2025-05-25', createdAt: '2023-02-03' },
  { id: 4, name: 'Felipe Moreira', photo: photo(4), birthdate: '1968-05-30', sex: 'male', phone: '+55 31 97444-1020', email: 'felipe.moreira@email.com', city: 'Belo Horizonte, MG', teleconsults: 5, lastConsult: '2025-04-28', createdAt: '2020-09-15' },
  { id: 5, name: 'Beatriz Santana', photo: photo(5), birthdate: '2018-07-19', sex: 'female', phone: '+55 48 98222-3344', email: 'mae.beatriz@email.com', city: 'Florianópolis, SC', teleconsults: 4, lastConsult: '2025-05-22', createdAt: '2019-01-20' },
  { id: 6, name: 'Gustavo Pereira', photo: photo(6), birthdate: '1995-04-08', sex: 'male', phone: '+55 41 99111-5566', email: 'gustavo.pereira@email.com', city: 'Curitiba, PR', teleconsults: 1, lastConsult: '2025-05-15', createdAt: '2024-03-04' },
  { id: 7, name: 'Camila Rodrigues', photo: photo(7), birthdate: '1980-11-12', sex: 'female', phone: '+55 11 98777-8899', email: 'camila.rodrigues@email.com', city: 'São Paulo, SP', teleconsults: 9, lastConsult: '2025-05-12', createdAt: '2021-03-12' },
  { id: 8, name: 'Lucas Fernandes', photo: photo(8), birthdate: '2001-02-28', sex: 'male', phone: '+55 51 99333-1122', email: 'lucas.fernandes@email.com', city: 'Porto Alegre, RS', teleconsults: 2, lastConsult: '2025-05-10', createdAt: '2023-03-20' },
  { id: 9, name: 'Patrícia Gomes', photo: photo(9), birthdate: '1958-09-03', sex: 'female', phone: '+55 81 98666-4455', email: 'patricia.gomes@email.com', city: 'Recife, PE', teleconsults: 15, lastConsult: '2025-05-08', createdAt: '2019-04-01' },
  { id: 10, name: 'André Carvalho', photo: photo(10), birthdate: '1976-06-17', sex: 'male', phone: '+55 61 99888-7766', email: 'andre.carvalho@email.com', city: 'Brasília, DF', teleconsults: 6, lastConsult: '2025-04-30', createdAt: '2020-04-08' },
  { id: 11, name: 'Renata Dias', photo: photo(11), birthdate: '1993-01-25', sex: 'female', phone: '+55 11 98234-5610', email: 'renata.dias@email.com', city: 'Santo André, SP', teleconsults: 8, lastConsult: '2025-05-24', createdAt: '2022-04-14' },
  { id: 12, name: 'Thiago Barbosa', photo: photo(12), birthdate: '1988-10-09', sex: 'male', phone: '+55 21 97123-9900', email: 'thiago.barbosa@email.com', city: 'Niterói, RJ', teleconsults: 3, lastConsult: '2025-05-19', createdAt: '2023-04-19' },
  { id: 13, name: 'Fernanda Ribeiro', photo: photo(13), birthdate: '1965-03-21', sex: 'female', phone: '+55 19 98345-1188', email: 'fernanda.ribeiro@email.com', city: 'Campinas, SP', teleconsults: 11, lastConsult: '2025-05-06', createdAt: '2018-04-23' },
  { id: 14, name: 'Marcelo Nunes', photo: photo(14), birthdate: '1999-12-15', sex: 'male', phone: '+55 48 99456-2277', email: 'marcelo.nunes@email.com', city: 'Joinville, SC', teleconsults: 1, lastConsult: '2025-05-21', createdAt: '2024-04-28' },
  { id: 15, name: 'Larissa Cardoso', photo: photo(15), birthdate: '1983-07-30', sex: 'female', phone: '+55 11 98567-3366', email: 'larissa.cardoso@email.com', city: 'Guarulhos, SP', teleconsults: 4, lastConsult: '2025-05-23', createdAt: '2021-05-02' },
  { id: 16, name: 'Eduardo Santos', photo: photo(16), birthdate: '1955-11-04', sex: 'male', phone: '+55 51 97678-4455', email: 'eduardo.santos@email.com', city: 'Canoas, RS', teleconsults: 18, lastConsult: '2025-05-17', createdAt: '2017-05-07' },
  { id: 17, name: 'Sofia Martins', photo: photo(17), birthdate: '2015-09-11', sex: 'female', phone: '+55 11 98321-7788', email: 'pais.sofia@email.com', city: 'São Paulo, SP', teleconsults: 5, lastConsult: '2025-05-26', createdAt: '2020-02-11' },
  { id: 18, name: 'Roberto Almeida', photo: photo(18), birthdate: '1970-04-19', sex: 'male', phone: '+55 31 99654-2010', email: 'roberto.almeida@email.com', city: 'Contagem, MG', teleconsults: 7, lastConsult: '2025-05-13', createdAt: '2019-08-19' },
  { id: 19, name: 'Vanessa Lopes', photo: photo(19), birthdate: '1991-08-07', sex: 'female', phone: '+55 71 98432-9988', email: 'vanessa.lopes@email.com', city: 'Salvador, BA', teleconsults: 2, lastConsult: '2025-05-27', createdAt: '2023-08-07' },
  { id: 20, name: 'Daniela Freitas', photo: photo(20), birthdate: '1962-02-13', sex: 'female', phone: '+55 11 98765-4321', email: 'daniela.freitas@email.com', city: 'São Paulo, SP', teleconsults: 13, lastConsult: '2025-05-09', createdAt: '2018-12-13' },
]

export function patientById(id: number): Patient | undefined {
  return PATIENTS.find((p) => p.id === id)
}

// ---- Consults (anchored around "today") ---------------------------------

const today = new Date()
const at = (offset: number, h = 9, m = 0) => {
  const d = new Date(today)
  d.setDate(d.getDate() + offset)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}
/** ISO timestamp `minutes` ago from now (used for the live waiting queue). */
const minsAgo = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString()

export const CONSULTS: Consult[] = [
  // Today — earlier slots already handled
  { id: 1, patientId: 1, doctorId: 4, datetime: at(0, 8, 0), type: 'return', status: 'completed', reason: 'Retorno — controle de pressão', duration: 18 },
  { id: 2, patientId: 2, doctorId: 8, datetime: at(0, 8, 30), type: 'video', status: 'completed', reason: 'Acompanhamento diabetes', duration: 22 },
  { id: 3, patientId: 13, doctorId: 8, datetime: at(0, 8, 50), type: 'return', status: 'completed', reason: 'Ajuste de insulina', duration: 16 },
  // In progress now
  { id: 4, patientId: 11, doctorId: 6, datetime: at(0, 9, 0), type: 'video', status: 'in_progress', reason: 'Crises de ansiedade', duration: 0 },
  // Waiting queue (na fila) — these also appear in QUEUE
  { id: 5, patientId: 3, doctorId: 3, datetime: at(0, 9, 15), type: 'video', status: 'waiting', reason: 'Lesão de pele no braço', duration: 0 },
  { id: 6, patientId: 17, doctorId: 2, datetime: at(0, 9, 20), type: 'video', status: 'waiting', reason: 'Tosse e febre baixa', duration: 0 },
  { id: 7, patientId: 7, doctorId: 1, datetime: at(0, 9, 25), type: 'return', status: 'waiting', reason: 'Resultado de exames', duration: 0 },
  { id: 8, patientId: 9, doctorId: 4, datetime: at(0, 9, 30), type: 'video', status: 'waiting', reason: 'Palpitações ocasionais', duration: 0 },
  { id: 9, patientId: 19, doctorId: 5, datetime: at(0, 9, 40), type: 'video', status: 'waiting', reason: 'Orientação contraceptiva', duration: 0 },
  // Today — scheduled (upcoming)
  { id: 10, patientId: 16, doctorId: 4, datetime: at(0, 10, 30), type: 'return', status: 'scheduled', reason: 'Insuficiência cardíaca — controle', duration: 0 },
  { id: 11, patientId: 5, doctorId: 2, datetime: at(0, 11, 0), type: 'video', status: 'scheduled', reason: 'Consulta de rotina pediátrica', duration: 0 },
  { id: 12, patientId: 20, doctorId: 1, datetime: at(0, 11, 30), type: 'video', status: 'scheduled', reason: 'Dores difusas', duration: 0 },
  { id: 13, patientId: 8, doctorId: 7, datetime: at(0, 14, 0), type: 'video', status: 'scheduled', reason: 'Plano alimentar', duration: 0 },
  { id: 14, patientId: 10, doctorId: 8, datetime: at(0, 14, 30), type: 'return', status: 'scheduled', reason: 'Reavaliação tireoide', duration: 0 },
  { id: 15, patientId: 12, doctorId: 6, datetime: at(0, 15, 0), type: 'video', status: 'scheduled', reason: 'Insônia', duration: 0 },
  { id: 16, patientId: 15, doctorId: 1, datetime: at(0, 15, 30), type: 'video', status: 'cancelled', reason: 'Dor de garganta', duration: 0 },
  // Yesterday
  { id: 17, patientId: 4, doctorId: 1, datetime: at(-1, 9, 0), type: 'video', status: 'completed', reason: 'Quadro gripal', duration: 14 },
  { id: 18, patientId: 6, doctorId: 1, datetime: at(-1, 10, 0), type: 'video', status: 'completed', reason: 'Dor abdominal', duration: 19 },
  { id: 19, patientId: 18, doctorId: 4, datetime: at(-1, 11, 0), type: 'return', status: 'completed', reason: 'Controle de medicação', duration: 12 },
  { id: 20, patientId: 14, doctorId: 6, datetime: at(-1, 14, 0), type: 'video', status: 'completed', reason: 'Terapia — sessão', duration: 45 },
  { id: 21, patientId: 15, doctorId: 3, datetime: at(-1, 15, 0), type: 'return', status: 'completed', reason: 'Acne — retorno', duration: 11 },
  // Tomorrow
  { id: 22, patientId: 1, doctorId: 4, datetime: at(1, 8, 30), type: 'return', status: 'scheduled', reason: 'Retorno cardiologia', duration: 0 },
  { id: 23, patientId: 7, doctorId: 8, datetime: at(1, 9, 30), type: 'video', status: 'scheduled', reason: 'Exames de tireoide', duration: 0 },
  { id: 24, patientId: 11, doctorId: 6, datetime: at(1, 10, 0), type: 'return', status: 'scheduled', reason: 'Acompanhamento ansiedade', duration: 0 },
  { id: 25, patientId: 3, doctorId: 7, datetime: at(1, 10, 30), type: 'video', status: 'scheduled', reason: 'Reeducação alimentar', duration: 0 },
  // This week (+2..+4)
  { id: 26, patientId: 16, doctorId: 4, datetime: at(2, 8, 0), type: 'return', status: 'scheduled', reason: 'Controle de medicação', duration: 0 },
  { id: 27, patientId: 5, doctorId: 2, datetime: at(2, 9, 0), type: 'video', status: 'scheduled', reason: 'Orientação pós-vacina', duration: 0 },
  { id: 28, patientId: 19, doctorId: 5, datetime: at(3, 10, 30), type: 'video', status: 'scheduled', reason: 'Resultado de exames', duration: 0 },
  { id: 29, patientId: 2, doctorId: 8, datetime: at(4, 10, 0), type: 'return', status: 'scheduled', reason: 'Hemoglobina glicada', duration: 0 },
  { id: 30, patientId: 9, doctorId: 1, datetime: at(4, 11, 0), type: 'video', status: 'scheduled', reason: 'Renovação de receita', duration: 0 },
]

export function consultById(id: number): Consult | undefined {
  return CONSULTS.find((c) => c.id === id)
}

// ---- Waiting queue (live, with wait times) ------------------------------
// Mirrors the `waiting` consults above; enteredAt drives the wait timer.

export const QUEUE: QueueEntry[] = [
  { id: 1, consultId: 7, patientId: 7, doctorId: 1, enteredAt: minsAgo(22), reason: 'Resultado de exames', priority: 'priority' },
  { id: 2, consultId: 5, patientId: 3, doctorId: 3, enteredAt: minsAgo(14), reason: 'Lesão de pele no braço', priority: 'normal' },
  { id: 3, consultId: 8, patientId: 9, doctorId: 4, enteredAt: minsAgo(9), reason: 'Palpitações ocasionais', priority: 'priority' },
  { id: 4, consultId: 6, patientId: 17, doctorId: 2, enteredAt: minsAgo(6), reason: 'Tosse e febre baixa', priority: 'normal' },
  { id: 5, consultId: 9, patientId: 19, doctorId: 5, enteredAt: minsAgo(3), reason: 'Orientação contraceptiva', priority: 'normal' },
]

// ---- Prescriptions (digital, with validation codes) ---------------------

export const PRESCRIPTIONS: Prescription[] = [
  { id: 1, patientId: 1, doctorId: 4, consultId: 1, date: at(0, 8, 18), drugs: [{ name: 'Losartana potássica 50mg', dosage: '1 comprimido 12/12h', duration: 'Uso contínuo' }], notes: 'Aferir pressão em casa 2x ao dia.', validationCode: 'TM-7QK3-2025' },
  { id: 2, patientId: 2, doctorId: 8, consultId: 2, date: at(0, 8, 52), drugs: [{ name: 'Metformina 850mg', dosage: '1 comprimido após café e jantar', duration: 'Uso contínuo' }, { name: 'Sinvastatina 20mg', dosage: '1 comprimido à noite', duration: 'Uso contínuo' }], notes: 'Retornar com exames em 3 meses.', validationCode: 'TM-9MX1-2025' },
  { id: 3, patientId: 11, doctorId: 6, consultId: null, date: at(-10, 9, 20), drugs: [{ name: 'Escitalopram 10mg', dosage: '1 comprimido pela manhã', duration: '60 dias' }], notes: 'Não suspender abruptamente. Reavaliar em consulta.', validationCode: 'TM-4PB8-2025' },
  { id: 4, patientId: 4, doctorId: 1, consultId: 17, date: at(-1, 9, 14), drugs: [{ name: 'Dipirona 500mg', dosage: '1 comprimido 6/6h se dor ou febre', duration: '5 dias' }, { name: 'Solução fisiológica nasal', dosage: '2 jatos em cada narina 3x/dia', duration: '7 dias' }], notes: 'Repouso e hidratação.', validationCode: 'TM-1RD6-2025' },
  { id: 5, patientId: 16, doctorId: 4, consultId: 19, date: at(-1, 11, 12), drugs: [{ name: 'Furosemida 40mg', dosage: '1 comprimido pela manhã', duration: 'Uso contínuo' }, { name: 'Carvedilol 25mg', dosage: '1 comprimido 12/12h', duration: 'Uso contínuo' }], notes: 'Pesar diariamente. Comunicar ganho > 2kg em 3 dias.', validationCode: 'TM-3WN2-2025' },
  { id: 6, patientId: 18, doctorId: 4, consultId: 19, date: at(-1, 11, 16), drugs: [{ name: 'Anlodipino 5mg', dosage: '1 comprimido pela manhã', duration: 'Uso contínuo' }], notes: 'Controle de pressão arterial.', validationCode: 'TM-6KP9-2025' },
  { id: 7, patientId: 14, doctorId: 6, consultId: 20, date: at(-1, 14, 40), drugs: [{ name: 'Zolpidem 10mg', dosage: '1 comprimido ao deitar', duration: '15 dias' }], notes: 'Higiene do sono. Evitar telas à noite.', validationCode: 'TM-8TF4-2025' },
]

// ---- Chat messages (samples per consult) --------------------------------

export const CHAT_MESSAGES: ChatMessage[] = [
  { id: 1, consultId: 4, sender: 'doctor', text: 'Olá, Renata! Estou te vendo bem. Como você está se sentindo hoje?', at: minsAgo(8) },
  { id: 2, consultId: 4, sender: 'patient', text: 'Oi, doutor. Tenho tido crises de ansiedade mais frequentes nesta semana.', at: minsAgo(7) },
  { id: 3, consultId: 4, sender: 'doctor', text: 'Entendo. Elas acontecem em algum momento específico do dia?', at: minsAgo(6) },
  { id: 4, consultId: 4, sender: 'patient', text: 'Principalmente à noite, antes de dormir.', at: minsAgo(5) },
  { id: 5, consultId: 4, sender: 'doctor', text: 'Certo. Vou te passar alguns exercícios de respiração e podemos ajustar a medicação. Já te envio a receita pelo app.', at: minsAgo(3) },
]

// ---- Dashboard chart series ---------------------------------------------

/** Consultations per day across the current week (video vs. return). */
export const CONSULTS_SERIES = {
  categories: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
  video: [28, 34, 31, 38, 35, 14, 6],
  return: [10, 13, 11, 15, 12, 5, 2],
}

/** Monthly revenue (teleconsultations), mock BRL. */
export const REVENUE_SERIES = {
  categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
  data: [98000, 112000, 104000, 131000, 148000, 139000],
}
