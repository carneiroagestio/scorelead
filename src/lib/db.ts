import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import type { DocumentData } from 'firebase/firestore';
import { nanoid } from 'nanoid';
import { db } from './firebase';
import type { Company, SDR, Assessment } from '../types';

// ─── Company ─────────────────────────────────────────────────────────────────

function docToCompany(id: string, data: DocumentData): Company {
  return {
    id,
    name: data.name,
    slug: data.slug,
    adminToken: data.adminToken ?? '',
    tierMode: data.tierMode ?? 'percent',
    criteria: data.criteria ?? [],
    tiers: data.tiers ?? [],
    createdAt: (data.createdAt as Timestamp)?.toDate() ?? new Date(),
  };
}

export async function createCompany(name: string, slug: string): Promise<Company> {
  // Slug é único: falha se já existir
  const existing = await getCompanyBySlug(slug);
  if (existing) throw new Error(`duplicate: slug "${slug}" já está em uso`);

  const id = nanoid(10);
  const company: Company = {
    id,
    name,
    slug,
    adminToken: nanoid(32),
    tierMode: 'percent',
    criteria: [],
    tiers: [],
    createdAt: new Date(),
  };
  await setDoc(doc(db, 'companies', id), {
    name: company.name,
    slug: company.slug,
    adminToken: company.adminToken,
    tierMode: company.tierMode,
    criteria: company.criteria,
    tiers: company.tiers,
    createdAt: Timestamp.fromDate(company.createdAt),
  });
  return company;
}

export async function getCompanyBySlug(slug: string): Promise<Company | null> {
  const snap = await getDocs(query(collection(db, 'companies'), where('slug', '==', slug)));
  if (snap.empty) return null;
  const d = snap.docs[0];
  return docToCompany(d.id, d.data());
}

export async function getCompany(id: string): Promise<Company | null> {
  const snap = await getDoc(doc(db, 'companies', id));
  if (!snap.exists()) return null;
  return docToCompany(snap.id, snap.data());
}

export async function listCompanies(): Promise<Company[]> {
  const snap = await getDocs(
    query(collection(db, 'companies'), orderBy('createdAt', 'desc')),
  );
  return snap.docs.map((d) => docToCompany(d.id, d.data()));
}

export async function updateCompany(id: string, patch: Partial<Company>): Promise<void> {
  const dbPatch: Record<string, unknown> = {};
  if (patch.name !== undefined) dbPatch.name = patch.name;
  if (patch.criteria !== undefined) dbPatch.criteria = patch.criteria;
  if (patch.tiers !== undefined) dbPatch.tiers = patch.tiers;
  if (patch.tierMode !== undefined) dbPatch.tierMode = patch.tierMode;
  await updateDoc(doc(db, 'companies', id), dbPatch);
}

export async function deleteCompany(id: string): Promise<void> {
  await deleteDoc(doc(db, 'companies', id));
}

// ─── SDR ─────────────────────────────────────────────────────────────────────

function docToSDR(id: string, data: DocumentData): SDR {
  return {
    id,
    name: data.name,
    token: data.token,
    createdAt: (data.createdAt as Timestamp)?.toDate() ?? new Date(),
  };
}

export async function createSDR(companyId: string, name: string): Promise<SDR> {
  const sdr = { name, token: nanoid(16), createdAt: new Date() };
  const ref = await addDoc(collection(db, 'companies', companyId, 'sdrs'), {
    ...sdr,
    createdAt: Timestamp.fromDate(sdr.createdAt),
  });
  return { id: ref.id, ...sdr };
}

export async function listSDRs(companyId: string): Promise<SDR[]> {
  const snap = await getDocs(
    query(collection(db, 'companies', companyId, 'sdrs'), orderBy('createdAt', 'asc')),
  );
  return snap.docs.map((d) => docToSDR(d.id, d.data()));
}

export async function getSDRByToken(companyId: string, token: string): Promise<SDR | null> {
  const snap = await getDocs(
    query(collection(db, 'companies', companyId, 'sdrs'), where('token', '==', token)),
  );
  if (snap.empty) return null;
  const d = snap.docs[0];
  return docToSDR(d.id, d.data());
}

export async function deleteSDR(companyId: string, sdrId: string): Promise<void> {
  await deleteDoc(doc(db, 'companies', companyId, 'sdrs', sdrId));
}

// ─── Assessment ──────────────────────────────────────────────────────────────

function docToAssessment(id: string, data: DocumentData): Assessment {
  return {
    id,
    leadName: data.leadName ?? '',
    selections: data.selections ?? {},
    totalPoints: data.totalPoints ?? 0,
    maxPoints: data.maxPoints ?? 0,
    percent: data.percent ?? 0,
    tierId: data.tierId ?? null,
    disqualified: data.disqualified ?? false,
    exportedText: data.exportedText ?? '',
    createdAt: (data.createdAt as Timestamp)?.toDate() ?? new Date(),
  };
}

export async function saveAssessment(
  companyId: string,
  sdrId: string,
  data: Omit<Assessment, 'id'>,
): Promise<Assessment> {
  const ref = await addDoc(
    collection(db, 'companies', companyId, 'sdrs', sdrId, 'assessments'),
    { ...data, createdAt: Timestamp.fromDate(data.createdAt) },
  );
  return { id: ref.id, ...data };
}

export async function listAssessments(companyId: string, sdrId: string): Promise<Assessment[]> {
  const snap = await getDocs(
    query(
      collection(db, 'companies', companyId, 'sdrs', sdrId, 'assessments'),
      orderBy('createdAt', 'desc'),
    ),
  );
  return snap.docs.map((d) => docToAssessment(d.id, d.data()));
}
