import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from './firebase';
import {
  handleFirestoreError,
  isSafeDocumentId,
  makeSafeId,
  OperationType,
  sanitizeBoundedText,
} from './firestoreErrors';
import { BANGLADESH_LOCATIONS } from './climateMarketData';
import { KNOWLEDGE_CATEGORIES, type KnowledgeArticle } from './knowledge';
import type { FarmCropRecord, FarmerProfile, WorkflowTask } from '../types/workspace';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'ashrafulsaif23@gmail.com';

export interface FirestoreFeedbackIssue {
  id: string;
  reporterUid: string;
  reporterName: string;
  category: 'agronomy' | 'translation' | 'safety' | 'data_quality';
  summary: string;
  status: 'open' | 'reviewed' | 'resolved';
  createdAt: string;
}

function defaultCrops(): FarmCropRecord[] {
  return [
    {
      id: 'live-crop-1',
      cropNameBn: 'বোরো ধান (ব্রি ধান-২৮)',
      cropNameEn: 'Boro Rice (BRRI dhan28)',
      variety: 'BRRI dhan28',
      growthStageBn: 'চারা রোপণ পরবর্তী বৃদ্ধি',
      growthStageEn: 'Vegetative Establishment',
      plantingDate: '2026-11-01',
      areaDecimals: 33,
      healthStatus: 'healthy',
    },
  ];
}

function buildInitialFarmDoc(user: User) {
  const displayName = sanitizeBoundedText(user.displayName || 'My Farm Workspace', 120, 'My Farm Workspace');
  return {
    uid: user.uid,
    nameBn: displayName,
    nameEn: displayName,
    roleLabelBn: 'ব্যক্তিগত খামার প্রোফাইল',
    roleLabelEn: 'Personal Farm Workspace',
    locationId: 'bogura-shibganj',
    districtBn: 'বগুড়া',
    districtEn: 'Bogura',
    upazilaBn: 'শিবগঞ্জ',
    upazilaEn: 'Shibganj',
    totalLandDecimals: 33,
    soilTypeBn: 'দোআঁশ মাটি',
    soilTypeEn: 'Loam Soil',
    preferredLanguage: 'bn' as const,
    consentMemoryStorage: false,
    consentUpdatedAt: '',
    crops: defaultCrops(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export async function ensureUserAndFarmInitialized(user: User): Promise<void> {
  if (!user.emailVerified || !isSafeDocumentId(user.uid)) return;

  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const userSnap = await getDoc(userRef);
    const safeDisplay = sanitizeBoundedText(user.displayName || 'Farmer User', 120, 'Farmer User');
    const safeEmail = sanitizeBoundedText(user.email || 'user@example.com', 160, 'user@example.com');
    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: safeEmail,
        displayName: safeDisplay,
        role: 'farmer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (userSnap.data()?.displayName !== safeDisplay) {
      await updateDoc(userRef, {
        displayName: safeDisplay,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  const farmPath = `farms/${user.uid}`;
  const farmRef = doc(db, 'farms', user.uid);
  try {
    const farmSnap = await getDoc(farmRef);
    if (!farmSnap.exists()) {
      await setDoc(farmRef, buildInitialFarmDoc(user));
      const initialTaskId = makeSafeId('task');
      await setDoc(doc(db, 'farms', user.uid, 'tasks', initialTaskId), {
        uid: user.uid,
        titleBn: 'খামার স্মৃতিতে সম্মতি প্রদান ও আপনার জেলা/উপজেলা নির্বাচন করুন',
        titleEn: 'Review farm memory consent and confirm your District/Upazila',
        category: 'expense',
        priority: 'medium',
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
        completed: false,
        source: 'Onboarding Checklist',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, farmPath);
  }
}

function timestampToIso(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export function subscribeToFarmerWorkspace(
  uid: string,
  callbacks: {
    onFarm: (farm: Omit<FarmerProfile, 'pastDiagnoses' | 'previousRecommendations'>) => void;
    onTasks: (tasks: WorkflowTask[]) => void;
    onDiagnoses: (diagnoses: FarmerProfile['pastDiagnoses']) => void;
    onRecommendations: (recs: FarmerProfile['previousRecommendations']) => void;
    onError: (err: Error) => void;
  }
): () => void {
  const unsubs: Unsubscribe[] = [];

  const farmPath = `farms/${uid}`;
  unsubs.push(
    onSnapshot(
      doc(db, 'farms', uid),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        callbacks.onFarm({
          id: uid,
          nameBn: d.nameBn || 'My Farm Workspace',
          nameEn: d.nameEn || 'My Farm Workspace',
          roleLabelBn: d.roleLabelBn || 'ব্যক্তিগত খামার প্রোফাইল',
          roleLabelEn: d.roleLabelEn || 'Personal Farm Workspace',
          locationId: d.locationId || 'bogura-shibganj',
          districtBn: d.districtBn || 'বগুড়া',
          districtEn: d.districtEn || 'Bogura',
          upazilaBn: d.upazilaBn || 'শিবগঞ্জ',
          upazilaEn: d.upazilaEn || 'Shibganj',
          totalLandDecimals: Number(d.totalLandDecimals) || 33,
          soilTypeBn: d.soilTypeBn || 'দোআঁশ মাটি',
          soilTypeEn: d.soilTypeEn || 'Loam Soil',
          preferredLanguage: d.preferredLanguage === 'en' ? 'en' : 'bn',
          consentMemoryStorage: Boolean(d.consentMemoryStorage),
          consentUpdatedAt: d.consentUpdatedAt || null,
          crops: Array.isArray(d.crops) ? d.crops : defaultCrops(),
        });
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.GET, farmPath);
        } catch (wrapped) {
          callbacks.onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    )
  );

  const tasksPath = `farms/${uid}/tasks`;
  unsubs.push(
    onSnapshot(
      query(collection(db, 'farms', uid, 'tasks'), where('uid', '==', uid), orderBy('createdAt', 'desc')),
      (snap) => {
        const list: WorkflowTask[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            titleBn: d.titleBn,
            titleEn: d.titleEn,
            category: d.category,
            priority: d.priority,
            dueDate: d.dueDate,
            completed: Boolean(d.completed),
            source: d.source,
            createdAt: timestampToIso(d.createdAt),
          };
        });
        callbacks.onTasks(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, tasksPath);
        } catch (wrapped) {
          callbacks.onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    )
  );

  const diagPath = `farms/${uid}/diagnoses`;
  unsubs.push(
    onSnapshot(
      query(collection(db, 'farms', uid, 'diagnoses'), where('uid', '==', uid), orderBy('createdAt', 'desc')),
      (snap) => {
        const list: FarmerProfile['pastDiagnoses'] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            date: d.date,
            crop: d.crop,
            summaryBn: d.summaryBn,
            summaryEn: d.summaryEn,
            confidence: d.confidence,
          };
        });
        callbacks.onDiagnoses(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, diagPath);
        } catch (wrapped) {
          callbacks.onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    )
  );

  const recsPath = `farms/${uid}/recommendations`;
  unsubs.push(
    onSnapshot(
      query(collection(db, 'farms', uid, 'recommendations'), where('uid', '==', uid), orderBy('createdAt', 'desc')),
      (snap) => {
        const list: FarmerProfile['previousRecommendations'] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            date: d.date,
            agent: d.agent,
            summaryBn: d.summaryBn,
            summaryEn: d.summaryEn,
            completed: Boolean(d.completed),
          };
        });
        callbacks.onRecommendations(list);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, recsPath);
        } catch (wrapped) {
          callbacks.onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    )
  );

  return () => {
    for (const u of unsubs) u();
  };
}

export async function saveFarmProfile(
  uid: string,
  existing: FarmerProfile,
  patch: Partial<FarmerProfile>
): Promise<void> {
  const path = `farms/${uid}`;
  const loc = BANGLADESH_LOCATIONS.find((l) => l.id === patch.locationId);
  const nextLand =
    typeof patch.totalLandDecimals === 'number' && Number.isFinite(patch.totalLandDecimals) && patch.totalLandDecimals > 0
      ? Math.min(50000, Number(patch.totalLandDecimals.toFixed(2)))
      : existing.totalLandDecimals;

  const updatePayload: Record<string, unknown> = {
    nameBn: sanitizeBoundedText(patch.nameBn ?? existing.nameBn, 120, existing.nameBn),
    nameEn: sanitizeBoundedText(patch.nameEn ?? existing.nameEn, 120, existing.nameEn),
    locationId: loc ? loc.id : existing.locationId,
    districtBn: loc ? loc.districtBn : existing.districtBn,
    districtEn: loc ? loc.districtEn : existing.districtEn,
    upazilaBn: loc ? loc.upazilaBn : existing.upazilaBn,
    upazilaEn: loc ? loc.upazilaEn : existing.upazilaEn,
    totalLandDecimals: nextLand,
    soilTypeBn: sanitizeBoundedText(patch.soilTypeBn ?? existing.soilTypeBn, 100, existing.soilTypeBn),
    soilTypeEn: sanitizeBoundedText(patch.soilTypeEn ?? existing.soilTypeEn, 100, existing.soilTypeEn),
    preferredLanguage: patch.preferredLanguage === 'en' ? 'en' : existing.preferredLanguage,
    crops: Array.isArray(patch.crops) ? patch.crops.slice(0, 15) : existing.crops.slice(0, 15),
    updatedAt: serverTimestamp(),
  };

  if (typeof patch.consentMemoryStorage === 'boolean') {
    updatePayload.consentMemoryStorage = patch.consentMemoryStorage;
    updatePayload.consentUpdatedAt = new Date().toISOString();
  }

  try {
    await updateDoc(doc(db, 'farms', uid), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAllFarmerMemory(user: User): Promise<void> {
  const uid = user.uid;
  const basePath = `farms/${uid}`;
  try {
    const subcollections = ['tasks', 'diagnoses', 'recommendations'] as const;
    for (const sub of subcollections) {
      const snap = await getDocs(query(collection(db, 'farms', uid, sub), where('uid', '==', uid)));
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
    }
    await deleteDoc(doc(db, 'farms', uid));
    await setDoc(doc(db, 'farms', uid), buildInitialFarmDoc(user));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, basePath);
  }
}

export async function addWorkflowTaskToFirestore(
  uid: string,
  task: Omit<WorkflowTask, 'id' | 'completed' | 'createdAt'>
): Promise<void> {
  const taskId = makeSafeId('task');
  const path = `farms/${uid}/tasks/${taskId}`;
  const validCategories = new Set(['irrigation', 'fertilizer', 'weather', 'diagnosis', 'harvest', 'expense']);
  const validPriorities = new Set(['high', 'medium', 'low']);
  const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)
    ? task.dueDate
    : new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);

  try {
    await setDoc(doc(db, 'farms', uid, 'tasks', taskId), {
      uid,
      titleBn: sanitizeBoundedText(task.titleBn, 180, 'কৃষি করণীয়'),
      titleEn: sanitizeBoundedText(task.titleEn, 180, 'Farm task'),
      category: validCategories.has(task.category) ? task.category : 'weather',
      priority: validPriorities.has(task.priority) ? task.priority : 'medium',
      dueDate,
      completed: false,
      source: sanitizeBoundedText(task.source, 60, 'Farmer Planner'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleWorkflowTaskInFirestore(
  uid: string,
  taskId: string,
  completed: boolean
): Promise<void> {
  if (!isSafeDocumentId(taskId)) return;
  const path = `farms/${uid}/tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'farms', uid, 'tasks', taskId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWorkflowTaskInFirestore(uid: string, taskId: string): Promise<void> {
  if (!isSafeDocumentId(taskId)) return;
  const path = `farms/${uid}/tasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'farms', uid, 'tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveConsentedDiagnosisToFirestore(
  uid: string,
  diagnosis: { crop: string; summaryBn: string; summaryEn: string; confidence: string }
): Promise<void> {
  const diagId = makeSafeId('diag');
  const path = `farms/${uid}/diagnoses/${diagId}`;
  try {
    await setDoc(doc(db, 'farms', uid, 'diagnoses', diagId), {
      uid,
      date: new Date().toISOString().slice(0, 10),
      crop: sanitizeBoundedText(diagnosis.crop, 80, 'Crop'),
      summaryBn: sanitizeBoundedText(diagnosis.summaryBn, 240, 'Diagnosis logged'),
      summaryEn: sanitizeBoundedText(diagnosis.summaryEn, 240, 'Diagnosis logged'),
      confidence: sanitizeBoundedText(diagnosis.confidence, 100, 'Moderate'),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveConsentedRecommendationToFirestore(
  uid: string,
  rec: { agent: string; summaryBn: string; summaryEn: string }
): Promise<void> {
  const recId = makeSafeId('rec');
  const path = `farms/${uid}/recommendations/${recId}`;
  try {
    await setDoc(doc(db, 'farms', uid, 'recommendations', recId), {
      uid,
      date: new Date().toISOString().slice(0, 10),
      agent: sanitizeBoundedText(rec.agent, 80, 'KRISHI AI'),
      summaryBn: sanitizeBoundedText(rec.summaryBn, 240, 'Advisory recorded'),
      summaryEn: sanitizeBoundedText(rec.summaryEn, 240, 'Advisory recorded'),
      completed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToKnowledgeArticles(
  onArticles: (articles: KnowledgeArticle[]) => void
): () => void {
  const path = 'knowledge_articles';
  return onSnapshot(
    query(collection(db, 'knowledge_articles'), orderBy('createdAt', 'desc')),
    (snap) => {
      const list: KnowledgeArticle[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          category: d.category,
          categoryBn: d.categoryBn,
          titleBn: d.titleBn,
          titleEn: d.titleEn,
          summaryBn: d.summaryBn,
          summaryEn: d.summaryEn,
          contentBn: d.contentBn,
          contentEn: d.contentEn,
          publisher: d.publisher,
          publishedDate: d.publishedDate,
          referenceUrl: d.referenceUrl,
          provenance: d.provenance === 'verified_guideline' ? 'verified_guideline' : 'illustrative_demo',
          tags: ['curated'],
        };
      });
      onArticles(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function publishKnowledgeArticleToFirestore(
  authorUid: string,
  input: {
    titleEn: string;
    titleBn: string;
    category: string;
    publisher: string;
    contentEn: string;
    contentBn?: string;
    referenceUrl?: string;
    provenance?: 'verified_guideline' | 'illustrative_demo';
  }
): Promise<void> {
  const articleId = makeSafeId('kb');
  const path = `knowledge_articles/${articleId}`;
  const matchedCat = KNOWLEDGE_CATEGORIES.find((c) => c.id === input.category) || KNOWLEDGE_CATEGORIES[0];
  const contentEn = sanitizeBoundedText(input.contentEn, 2000, 'Agronomic note');
  const contentBn = sanitizeBoundedText(input.contentBn || contentEn, 2000, contentEn);
  const titleEn = sanitizeBoundedText(input.titleEn, 160, 'Agronomy Guideline');
  const titleBn = sanitizeBoundedText(input.titleBn || titleEn, 160, titleEn);
  const referenceUrl =
    input.referenceUrl && /^https?:\/\/.+/.test(input.referenceUrl)
      ? input.referenceUrl.slice(0, 240)
      : 'https://dae.gov.bd';

  try {
    await setDoc(doc(db, 'knowledge_articles', articleId), {
      titleBn,
      titleEn,
      category: matchedCat.id,
      categoryBn: matchedCat.labelBn,
      summaryBn: sanitizeBoundedText(contentBn, 240, titleBn),
      summaryEn: sanitizeBoundedText(contentEn, 240, titleEn),
      contentBn,
      contentEn,
      publisher: sanitizeBoundedText(input.publisher, 120, 'DAE Bangladesh'),
      publishedDate: new Date().toISOString().slice(0, 10),
      referenceUrl,
      provenance: input.provenance === 'illustrative_demo' ? 'illustrative_demo' : 'verified_guideline',
      authorUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToFeedbackIssues(
  uid: string,
  isAdmin: boolean,
  onIssues: (issues: FirestoreFeedbackIssue[]) => void
): () => void {
  const path = 'feedback_issues';
  const q = isAdmin
    ? query(collection(db, 'feedback_issues'), orderBy('createdAt', 'desc'))
    : query(collection(db, 'feedback_issues'), where('reporterUid', '==', uid));

  return onSnapshot(
    q,
    (snap) => {
      const list: FirestoreFeedbackIssue[] = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            reporterUid: d.reporterUid,
            reporterName: d.reporterName,
            category: d.category,
            summary: d.summary,
            status: d.status,
            createdAt: timestampToIso(d.createdAt),
          };
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onIssues(list);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function resolveFeedbackIssueInFirestore(issueId: string): Promise<void> {
  if (!isSafeDocumentId(issueId)) return;
  const path = `feedback_issues/${issueId}`;
  try {
    await updateDoc(doc(db, 'feedback_issues', issueId), {
      status: 'resolved',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
