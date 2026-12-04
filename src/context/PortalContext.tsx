import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SECTIONS,
  DEFAULT_SITE_SETTINGS,
  INITIAL_APPROVED_PLATFORMS,
} from '../data/defaults';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  PlatformItem,
  PortalCategory,
  PortalSection,
  SiteSettings,
  SubmissionItem,
  SubmissionStatus,
  UserAccount,
  UserRole,
} from '../types/portal';
import {
  clampStr,
  isValidHttpUrl,
  sanitizePlatformPayload,
  sanitizeSettingsPayload,
  sanitizeSlug,
  sanitizeSubmissionPayload,
} from '../utils/validation';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface PortalContextValue {
  user: User | null;
  userProfile: UserAccount | null;
  authLoading: boolean;
  dataLoading: boolean;
  isAdmin: boolean;
  isEditor: boolean;
  canReview: boolean;
  isBootstrappedAdmin: boolean;
  sections: PortalSection[];
  categories: PortalCategory[];
  platforms: PlatformItem[];
  publishedPlatforms: PlatformItem[];
  submissions: SubmissionItem[];
  usersList: UserAccount[];
  siteSettings: SiteSettings;
  favorites: string[];
  hasFirestoreData: boolean;
  toasts: ToastItem[];
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  toggleFavorite: (platformId: string) => Promise<void>;
  recordPlatformVisit: (platform: PlatformItem) => Promise<void>;
  seedInitialData: () => Promise<void>;
  clearDemoPlatforms: () => Promise<void>;
  addPlatform: (
    payload: Omit<PlatformItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'visitCount'>
  ) => Promise<void>;
  updatePlatform: (
    id: string,
    payload: Omit<PlatformItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'visitCount'>
  ) => Promise<void>;
  deletePlatform: (id: string) => Promise<void>;
  togglePlatformStatus: (platform: PlatformItem) => Promise<void>;
  reorderPlatforms: (orderedIds: string[]) => Promise<void>;
  addSection: (payload: Omit<PortalSection, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateSection: (
    id: string,
    payload: Omit<PortalSection, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  deleteSection: (id: string) => Promise<void>;
  reorderSections: (orderedIds: string[]) => Promise<void>;
  addCategory: (name: string, sectionId: string) => Promise<void>;
  updateCategory: (id: string, name: string, sectionId: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  submitTeacherPlatform: (
    payload: Pick<
      SubmissionItem,
      | 'teacherName'
      | 'platformName'
      | 'url'
      | 'description'
      | 'sectionId'
      | 'sectionName'
      | 'specialty'
      | 'targetAudience'
      | 'logoUrl'
    >
  ) => Promise<void>;
  reviseTeacherSubmission: (
    submissionId: string,
    payload: Pick<
      SubmissionItem,
      | 'teacherName'
      | 'platformName'
      | 'url'
      | 'description'
      | 'sectionId'
      | 'sectionName'
      | 'specialty'
      | 'targetAudience'
      | 'logoUrl'
    >
  ) => Promise<void>;
  reviewSubmission: (
    submission: SubmissionItem,
    decision: Exclude<SubmissionStatus, 'pending'>,
    reviewNote: string
  ) => Promise<void>;
  updateUserRole: (
    uid: string,
    role: UserRole,
    canReviewSubmissions: boolean,
    department: string
  ) => Promise<void>;
  updateSiteSettings: (settings: SiteSettings) => Promise<void>;
}

const PortalContext = createContext<PortalContextValue | null>(null);
const GUEST_FAVORITES_KEY = 'lubab_guest_favorites_v1';

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserAccount | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);

  const [fsSections, setFsSections] = useState<PortalSection[]>([]);
  const [fsCategories, setFsCategories] = useState<PortalCategory[]>([]);
  const [fsPlatforms, setFsPlatforms] = useState<PlatformItem[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [usersList, setUsersList] = useState<UserAccount[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [hasFirestoreSections, setHasFirestoreSections] = useState(false);
  const [hasFirestorePlatforms, setHasFirestorePlatforms] = useState(false);

  const [guestFavorites, setGuestFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_FAVORITES_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [userFavorites, setUserFavorites] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const isBootstrappedAdmin = Boolean(
    user?.email === BOOTSTRAPPED_ADMIN_EMAIL && user?.emailVerified
  );

  const isAdmin = Boolean(isBootstrappedAdmin || userProfile?.role === 'admin');
  const isEditor = Boolean(isAdmin || userProfile?.role === 'editor');
  const canReview = Boolean(
    isAdmin || (userProfile?.role === 'editor' && userProfile?.canReviewSubmissions)
  );

  // Test Firestore connectivity on boot
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Apply dynamic CSS colors from SiteSettings
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--hub-primary', siteSettings.primaryColor || '#0F2547');
    root.style.setProperty('--hub-secondary', siteSettings.secondaryColor || '#1D4ED8');
    root.style.setProperty('--hub-accent', siteSettings.accentColor || '#0D9488');
  }, [siteSettings]);

  // Listen to auth changes & ensure user document exists
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setUser(firebaseUser);
      if (!firebaseUser) {
        setUserProfile(null);
        setAuthLoading(false);
        return;
      }

      const userRef = doc(db, 'users', firebaseUser.uid);
      try {
        const snap = await getDoc(userRef);
        const isBootstrap =
          firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL && firebaseUser.emailVerified;
        if (!snap.exists()) {
          await setDoc(userRef, {
            uid: firebaseUser.uid,
            displayName: clampStr(firebaseUser.displayName || 'مستخدمة البوابة', 120),
            email: clampStr(firebaseUser.email || '', 200),
            photoUrl: clampStr(firebaseUser.photoURL || '', 1000),
            role: isBootstrap ? 'admin' : 'teacher',
            canReviewSubmissions: isBootstrap,
            department: isBootstrap ? 'إدارة البوابة الرقمية' : '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        unsubProfile = onSnapshot(
          userRef,
          (docSnap) => {
            if (docSnap.exists()) {
              setUserProfile(docSnap.data() as UserAccount);
            }
            setAuthLoading(false);
          },
          (err) => {
            setAuthLoading(false);
            handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
          }
        );
      } catch (err) {
        setAuthLoading(false);
        handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  // Listen to public settings/site
  useEffect(() => {
    const settingsRef = doc(db, 'settings', 'site');
    const unsub = onSnapshot(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteSettings>;
          setSiteSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...data,
            logoUrl: data.logoUrl || DEFAULT_SITE_SETTINGS.logoUrl,
            platformLogoUrl: data.platformLogoUrl || DEFAULT_SITE_SETTINGS.platformLogoUrl,
          });
        } else {
          setSiteSettings(DEFAULT_SITE_SETTINGS);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, 'settings/site');
      }
    );
    return () => unsub();
  }, []);

  // Listen to sections
  useEffect(() => {
    const sectionsQuery = isBootstrappedAdmin
      ? collection(db, 'sections')
      : query(collection(db, 'sections'), where('isActive', '==', true));

    const unsub = onSnapshot(
      sectionsQuery,
      (snapshot) => {
        const items = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }) as PortalSection)
          .sort((a, b) => a.order - b.order);
        setFsSections(items);
        setHasFirestoreSections(items.length > 0);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'sections');
      }
    );
    return () => unsub();
  }, [isBootstrappedAdmin]);

  // Listen to categories
  useEffect(() => {
    const categoriesQuery = isBootstrappedAdmin
      ? collection(db, 'categories')
      : query(collection(db, 'categories'), where('order', '>=', 0));

    const unsub = onSnapshot(
      categoriesQuery,
      (snapshot) => {
        const items = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }) as PortalCategory)
          .sort((a, b) => a.order - b.order);
        setFsCategories(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'categories');
      }
    );
    return () => unsub();
  }, [isBootstrappedAdmin]);

  // Listen to platforms (published for public, all for bootstrapped admin, plus creator's own)
  useEffect(() => {
    let publishedDocs: PlatformItem[] = [];
    let ownDocs: PlatformItem[] = [];

    const mergeAndSet = () => {
      const map = new Map<string, PlatformItem>();
      publishedDocs.forEach((p) => map.set(p.id, p));
      ownDocs.forEach((p) => map.set(p.id, p));
      const sorted = Array.from(map.values()).sort((a, b) => a.order - b.order);
      setFsPlatforms(sorted);
      setHasFirestorePlatforms(sorted.length > 0);
      setDataLoading(false);
    };

    const mainQuery = isBootstrappedAdmin
      ? collection(db, 'platforms')
      : query(collection(db, 'platforms'), where('status', '==', 'published'));

    const unsubMain = onSnapshot(
      mainQuery,
      (snapshot) => {
        publishedDocs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as PlatformItem);
        mergeAndSet();
      },
      (err) => {
        setDataLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'platforms');
      }
    );

    let unsubOwn: (() => void) | null = null;
    if (user && user.emailVerified && !isBootstrappedAdmin) {
      const ownQuery = query(collection(db, 'platforms'), where('createdBy', '==', user.uid));
      unsubOwn = onSnapshot(
        ownQuery,
        (snapshot) => {
          ownDocs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as PlatformItem);
          mergeAndSet();
        },
        (err) => {
          handleFirestoreError(err, OperationType.LIST, 'platforms/own');
        }
      );
    }

    return () => {
      unsubMain();
      if (unsubOwn) unsubOwn();
    };
  }, [user, isBootstrappedAdmin]);

  // Listen to submissions (all for bootstrapped admin, own for signed-in teacher)
  useEffect(() => {
    if (!user || !user.emailVerified) {
      setSubmissions([]);
      return;
    }

    const subQuery = isBootstrappedAdmin
      ? collection(db, 'submissions')
      : query(collection(db, 'submissions'), where('teacherUid', '==', user.uid));

    const unsub = onSnapshot(
      subQuery,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as SubmissionItem);
        items.sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number })?.seconds || 0;
          const tB = (b.createdAt as { seconds?: number })?.seconds || 0;
          return tB - tA;
        });
        setSubmissions(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'submissions');
      }
    );
    return () => unsub();
  }, [user, isBootstrappedAdmin]);

  // Listen to users list (for bootstrapped admin only)
  useEffect(() => {
    if (!isBootstrappedAdmin) {
      setUsersList([]);
      return;
    }
    const unsub = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const list = snapshot.docs.map((d) => d.data() as UserAccount);
        setUsersList(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'users');
      }
    );
    return () => unsub();
  }, [isBootstrappedAdmin]);

  // Listen to signed-in user favorites
  useEffect(() => {
    if (!user || !user.emailVerified) {
      setUserFavorites([]);
      return;
    }
    const favCol = collection(db, 'users', user.uid, 'favorites');
    const unsub = onSnapshot(
      favCol,
      (snapshot) => {
        setUserFavorites(snapshot.docs.map((d) => d.id));
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/favorites`);
      }
    );
    return () => unsub();
  }, [user]);

  const seedInitialData = useCallback(async () => {
    if (!auth.currentUser) {
      showToast('يرجى تسجيل الدخول بحساب الإدارة أولًا', 'error');
      return;
    }
    try {
      const batch = writeBatch(db);
      const settingsSnap = await getDoc(doc(db, 'settings', 'site'));
      if (!settingsSnap.exists()) {
        batch.set(doc(db, 'settings', 'site'), {
          ...sanitizeSettingsPayload(DEFAULT_SITE_SETTINGS),
          updatedAt: serverTimestamp(),
        });
      }

      const existingSecs = await getDocs(collection(db, 'sections'));
      const existingSecIds = new Set(existingSecs.docs.map((d) => d.id));
      for (const sec of DEFAULT_SECTIONS) {
        if (!existingSecIds.has(sec.id)) {
          batch.set(doc(db, 'sections', sec.id), {
            name: sec.name,
            slug: sec.slug,
            description: sec.description,
            iconName: sec.iconName,
            order: sec.order,
            isActive: sec.isActive,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      const existingCats = await getDocs(collection(db, 'categories'));
      const existingCatIds = new Set(existingCats.docs.map((d) => d.id));
      for (const cat of DEFAULT_CATEGORIES) {
        if (!existingCatIds.has(cat.id)) {
          batch.set(doc(db, 'categories', cat.id), {
            name: cat.name,
            sectionId: cat.sectionId,
            order: cat.order,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      for (const plat of INITIAL_APPROVED_PLATFORMS) {
        const platSnap = await getDoc(doc(db, 'platforms', plat.id));
        if (!platSnap.exists()) {
          const clean = sanitizePlatformPayload(plat);
          batch.set(doc(db, 'platforms', plat.id), {
            ...clean,
            visitCount: 0,
            createdBy: auth.currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      await batch.commit();
      try {
        localStorage.setItem('lubab_midad_persisted_v1', '1');
      } catch {
        // ignore
      }
      showToast('تمت تهيئة إعدادات البوابة والأقسام والمنصة المعتمدة بنجاح', 'success');
    } catch (err) {
      showToast('تعذر حفظ البيانات الأولية في قاعدة البيانات', 'error');
      handleFirestoreError(err, OperationType.WRITE, 'seed');
    }
  }, [showToast]);

  // Auto-seed when Admin signs in and Firestore is empty
  useEffect(() => {
    if (!authLoading && isAdmin && !dataLoading && !hasFirestoreSections) {
      seedInitialData().catch(() => {
        // Already surfaced via toast
      });
    }
  }, [authLoading, isAdmin, dataLoading, hasFirestoreSections, seedInitialData]);

  // Ensure user-requested Midad platform is persisted once if sections were seeded earlier
  useEffect(() => {
    if (authLoading || !isAdmin || dataLoading || !hasFirestoreSections) return;
    let alreadyPersisted = false;
    try {
      alreadyPersisted = localStorage.getItem('lubab_midad_persisted_v1') === '1';
    } catch {
      alreadyPersisted = false;
    }
    if (alreadyPersisted) return;
    if (fsPlatforms.some((p) => p.id === 'plat-midad')) {
      try {
        localStorage.setItem('lubab_midad_persisted_v1', '1');
      } catch {
        // ignore
      }
      return;
    }
    const plat = INITIAL_APPROVED_PLATFORMS[0];
    if (!plat || !auth.currentUser) return;
    const clean = sanitizePlatformPayload(plat);
    setDoc(doc(db, 'platforms', plat.id), {
      ...clean,
      visitCount: 0,
      createdBy: auth.currentUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
      .then(() => {
        try {
          localStorage.setItem('lubab_midad_persisted_v1', '1');
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // handled quietly
      });
  }, [authLoading, isAdmin, dataLoading, hasFirestoreSections, fsPlatforms]);

  const sections = useMemo(
    () => (hasFirestoreSections ? fsSections : DEFAULT_SECTIONS),
    [hasFirestoreSections, fsSections]
  );

  const categories = useMemo(
    () => (fsCategories.length > 0 ? fsCategories : DEFAULT_CATEGORIES),
    [fsCategories]
  );

  const platforms = useMemo(
    () =>
      hasFirestorePlatforms || hasFirestoreSections
        ? fsPlatforms
        : INITIAL_APPROVED_PLATFORMS,
    [hasFirestorePlatforms, hasFirestoreSections, fsPlatforms]
  );

  const publishedPlatforms = useMemo(
    () => platforms.filter((p) => p.status === 'published'),
    [platforms]
  );

  const favorites = useMemo(
    () => (user && user.emailVerified ? userFavorites : guestFavorites),
    [user, userFavorites, guestFavorites]
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('تم تسجيل الدخول بنجاح', 'success');
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        showToast('تم إغلاق نافذة تسجيل الدخول', 'info');
      } else {
        showToast('تعذر إتمام تسجيل الدخول. تأكدي من السماح للنوافذ المنبثقة.', 'error');
      }
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    showToast('تم تسجيل الخروج بنجاح', 'info');
  }, [showToast]);

  const toggleFavorite = useCallback(
    async (platformId: string) => {
      if (user && user.emailVerified) {
        const favRef = doc(db, 'users', user.uid, 'favorites', platformId);
        try {
          if (userFavorites.includes(platformId)) {
            await deleteDoc(favRef);
            showToast('تمت إزالة المنصة من المفضلة', 'info');
          } else {
            await setDoc(favRef, {
              userId: user.uid,
              platformId,
              createdAt: serverTimestamp(),
            });
            showToast('تمت إضافة المنصة إلى المفضلة', 'success');
          }
        } catch (err) {
          showToast('تعذر تحديث المفضلة', 'error');
          handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/favorites/${platformId}`);
        }
      } else {
        setGuestFavorites((prev) => {
          const exists = prev.includes(platformId);
          const next = exists ? prev.filter((id) => id !== platformId) : [...prev, platformId];
          try {
            localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(next));
          } catch {
            // ignore storage limits
          }
          showToast(
            exists ? 'تمت إزالة المنصة من المفضلة' : 'تم حفظ المنصة في مفضلتك على هذا المتصفح',
            exists ? 'info' : 'success'
          );
          return next;
        });
      }
    },
    [user, userFavorites, showToast]
  );

  const recordPlatformVisit = useCallback(async (platform: PlatformItem) => {
    if (!auth.currentUser || !auth.currentUser.emailVerified || platform.status !== 'published') {
      return;
    }
    if (!hasFirestorePlatforms) return;
    try {
      await updateDoc(doc(db, 'platforms', platform.id), {
        visitCount: increment(1),
      });
    } catch {
      // Non-blocking telemetry
    }
  }, [hasFirestorePlatforms]);

  const clearDemoPlatforms = useCallback(async () => {
    if (!isAdmin) return;
    const demoItems = fsPlatforms.filter((p) => p.isDemo);
    if (demoItems.length === 0) {
      showToast('لا توجد منصات تجريبية حاليًا', 'info');
      return;
    }
    try {
      const batch = writeBatch(db);
      demoItems.forEach((p) => batch.delete(doc(db, 'platforms', p.id)));
      await batch.commit();
      showToast(`تم حذف ${demoItems.length} منصة تجريبية بنجاح`, 'success');
    } catch (err) {
      showToast('تعذر حذف المنصات التجريبية', 'error');
      handleFirestoreError(err, OperationType.DELETE, 'platforms');
    }
  }, [isAdmin, fsPlatforms, showToast]);

  const addPlatform = useCallback(
    async (
      payload: Omit<PlatformItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'visitCount'>
    ) => {
      if (!auth.currentUser) throw new Error('Unauthorized');
      if (!isValidHttpUrl(payload.url)) {
        showToast('الرابط غير صالح. يجب أن يبدأ بـ https:// أو http://', 'error');
        throw new Error('Invalid URL');
      }
      // Prevent duplicate URLs
      const normalizedTarget = payload.url.trim().replace(/\/+$/, '').toLowerCase();
      const duplicate = fsPlatforms.find(
        (p) => p.url.trim().replace(/\/+$/, '').toLowerCase() === normalizedTarget
      );
      if (duplicate) {
        showToast(`هذه المنصة مسجلة مسبقًا باسم "${duplicate.name}"`, 'error');
        throw new Error('Duplicate URL');
      }

      const id = `plat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const clean = sanitizePlatformPayload(payload);
      try {
        await setDoc(doc(db, 'platforms', id), {
          ...clean,
          visitCount: 0,
          createdBy: auth.currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('تمت إضافة المنصة وحفظها بنجاح', 'success');
      } catch (err) {
        showToast('تعذر إضافة المنصة. تحققي من الحقول والصلاحيات.', 'error');
        handleFirestoreError(err, OperationType.CREATE, `platforms/${id}`);
      }
    },
    [fsPlatforms, showToast]
  );

  const updatePlatform = useCallback(
    async (
      id: string,
      payload: Omit<PlatformItem, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'visitCount'>
    ) => {
      if (!isValidHttpUrl(payload.url)) {
        showToast('الرابط غير صالح. يجب أن يبدأ بـ https:// أو http://', 'error');
        throw new Error('Invalid URL');
      }
      const normalizedTarget = payload.url.trim().replace(/\/+$/, '').toLowerCase();
      const duplicate = fsPlatforms.find(
        (p) => p.id !== id && p.url.trim().replace(/\/+$/, '').toLowerCase() === normalizedTarget
      );
      if (duplicate) {
        showToast(`الرابط مستخدم بالفعل في منصة "${duplicate.name}"`, 'error');
        throw new Error('Duplicate URL');
      }
      const clean = sanitizePlatformPayload(payload);
      try {
        await updateDoc(doc(db, 'platforms', id), {
          ...clean,
          updatedAt: serverTimestamp(),
        });
        showToast('تم تحديث بيانات المنصة بنجاح', 'success');
      } catch (err) {
        showToast('تعذر تحديث بيانات المنصة', 'error');
        handleFirestoreError(err, OperationType.UPDATE, `platforms/${id}`);
      }
    },
    [fsPlatforms, showToast]
  );

  const deletePlatform = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'platforms', id));
        showToast('تم حذف المنصة نهائيًا', 'success');
      } catch (err) {
        showToast('تعذر حذف المنصة', 'error');
        handleFirestoreError(err, OperationType.DELETE, `platforms/${id}`);
      }
    },
    [showToast]
  );

  const togglePlatformStatus = useCallback(
    async (platform: PlatformItem) => {
      const nextStatus = platform.status === 'published' ? 'hidden' : 'published';
      try {
        await updateDoc(doc(db, 'platforms', platform.id), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        showToast(
          nextStatus === 'published' ? 'تمت إعادة نشر المنصة بنجاح' : 'تم إخفاء المنصة مؤقتًا',
          'success'
        );
      } catch (err) {
        showToast('تعذر تغيير حالة المنصة', 'error');
        handleFirestoreError(err, OperationType.UPDATE, `platforms/${platform.id}`);
      }
    },
    [showToast]
  );

  const reorderPlatforms = useCallback(
    async (orderedIds: string[]) => {
      try {
        const batch = writeBatch(db);
        orderedIds.forEach((id, index) => {
          batch.update(doc(db, 'platforms', id), {
            order: index + 1,
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
        showToast('تم حفظ ترتيب المنصات بنجاح', 'success');
      } catch (err) {
        showToast('تعذر إعادة ترتيب المنصات', 'error');
        handleFirestoreError(err, OperationType.UPDATE, 'platforms/reorder');
      }
    },
    [showToast]
  );

  const addSection = useCallback(
    async (payload: Omit<PortalSection, 'id' | 'createdAt' | 'updatedAt'>) => {
      const id = `sec-${Date.now().toString(36)}`;
      try {
        await setDoc(doc(db, 'sections', id), {
          name: clampStr(payload.name, 120),
          slug: sanitizeSlug(payload.slug || id),
          description: clampStr(payload.description, 350),
          iconName: clampStr(payload.iconName || 'Globe', 50),
          order: Math.max(0, Math.floor(payload.order)),
          isActive: Boolean(payload.isActive),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('تمت إضافة القسم بنجاح', 'success');
      } catch (err) {
        showToast('تعذر إضافة القسم', 'error');
        handleFirestoreError(err, OperationType.CREATE, `sections/${id}`);
      }
    },
    [showToast]
  );

  const updateSection = useCallback(
    async (id: string, payload: Omit<PortalSection, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        await updateDoc(doc(db, 'sections', id), {
          name: clampStr(payload.name, 120),
          slug: sanitizeSlug(payload.slug || id),
          description: clampStr(payload.description, 350),
          iconName: clampStr(payload.iconName || 'Globe', 50),
          order: Math.max(0, Math.floor(payload.order)),
          isActive: Boolean(payload.isActive),
          updatedAt: serverTimestamp(),
        });
        showToast('تم تحديث بيانات القسم', 'success');
      } catch (err) {
        showToast('تعذر تحديث القسم', 'error');
        handleFirestoreError(err, OperationType.UPDATE, `sections/${id}`);
      }
    },
    [showToast]
  );

  const deleteSection = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'sections', id));
        showToast('تم حذف القسم بنجاح', 'success');
      } catch (err) {
        showToast('تعذر حذف القسم', 'error');
        handleFirestoreError(err, OperationType.DELETE, `sections/${id}`);
      }
    },
    [showToast]
  );

  const reorderSections = useCallback(
    async (orderedIds: string[]) => {
      try {
        const batch = writeBatch(db);
        orderedIds.forEach((id, idx) => {
          batch.update(doc(db, 'sections', id), {
            order: idx + 1,
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
        showToast('تم حفظ ترتيب الأقسام', 'success');
      } catch (err) {
        showToast('تعذر إعادة ترتيب الأقسام', 'error');
        handleFirestoreError(err, OperationType.UPDATE, 'sections/reorder');
      }
    },
    [showToast]
  );

  const addCategory = useCallback(
    async (name: string, sectionId: string) => {
      const id = `cat-${Date.now().toString(36)}`;
      try {
        await setDoc(doc(db, 'categories', id), {
          name: clampStr(name, 100),
          sectionId,
          order: categories.length + 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('تمت إضافة التصنيف الفرعي', 'success');
      } catch (err) {
        showToast('تعذر إضافة التصنيف الفرعي', 'error');
        handleFirestoreError(err, OperationType.CREATE, `categories/${id}`);
      }
    },
    [categories.length, showToast]
  );

  const updateCategory = useCallback(
    async (id: string, name: string, sectionId: string) => {
      try {
        await updateDoc(doc(db, 'categories', id), {
          name: clampStr(name, 100),
          sectionId,
          updatedAt: serverTimestamp(),
        });
        showToast('تم تحديث التصنيف الفرعي', 'success');
      } catch (err) {
        showToast('تعذر تحديث التصنيف الفرعي', 'error');
        handleFirestoreError(err, OperationType.UPDATE, `categories/${id}`);
      }
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      try {
        await deleteDoc(doc(db, 'categories', id));
        showToast('تم حذف التصنيف الفرعي', 'success');
      } catch (err) {
        showToast('تعذر حذف التصنيف', 'error');
        handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
      }
    },
    [showToast]
  );

  const submitTeacherPlatform = useCallback(
    async (
      payload: Pick<
        SubmissionItem,
        | 'teacherName'
        | 'platformName'
        | 'url'
        | 'description'
        | 'sectionId'
        | 'sectionName'
        | 'specialty'
        | 'targetAudience'
        | 'logoUrl'
      >
    ) => {
      if (!auth.currentUser) throw new Error('Not signed in');
      if (!isValidHttpUrl(payload.url)) {
        showToast('يرجى إدخال رابط إلكتروني صحيح يبدأ بـ https://', 'error');
        throw new Error('Invalid URL');
      }
      const normalizedTarget = payload.url.trim().replace(/\/+$/, '').toLowerCase();
      const dupPlatform = publishedPlatforms.find(
        (p) => p.url.trim().replace(/\/+$/, '').toLowerCase() === normalizedTarget
      );
      if (dupPlatform) {
        showToast(`هذه المنصة موجودة بالفعل في البوابة باسم "${dupPlatform.name}"`, 'error');
        throw new Error('Duplicate URL');
      }

      const id = `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const clean = sanitizeSubmissionPayload(payload);
      try {
        await setDoc(doc(db, 'submissions', id), {
          ...clean,
          teacherUid: auth.currentUser.uid,
          teacherEmail: clampStr(auth.currentUser.email || '', 200),
          status: 'pending',
          reviewNote: '',
          reviewedBy: '',
          publishedPlatformId: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('تم إرسال منصتك بنجاح وهي الآن قيد المراجعة الإدارية', 'success');
      } catch (err) {
        showToast('تعذر إرسال الطلب. تأكدي من تهيئة الأقسام وصحة البيانات.', 'error');
        handleFirestoreError(err, OperationType.CREATE, `submissions/${id}`);
      }
    },
    [publishedPlatforms, showToast]
  );

  const reviseTeacherSubmission = useCallback(
    async (
      submissionId: string,
      payload: Pick<
        SubmissionItem,
        | 'teacherName'
        | 'platformName'
        | 'url'
        | 'description'
        | 'sectionId'
        | 'sectionName'
        | 'specialty'
        | 'targetAudience'
        | 'logoUrl'
      >
    ) => {
      if (!isValidHttpUrl(payload.url)) {
        showToast('يرجى إدخال رابط صحيح يبدأ بـ https://', 'error');
        throw new Error('Invalid URL');
      }
      const clean = sanitizeSubmissionPayload(payload);
      try {
        await updateDoc(doc(db, 'submissions', submissionId), {
          ...clean,
          status: 'pending',
          updatedAt: serverTimestamp(),
        });
        showToast('تم تعديل الطلب وإعادة إرساله للمراجعة', 'success');
      } catch (err) {
        showToast('تعذر تحديث الطلب', 'error');
        handleFirestoreError(err, OperationType.UPDATE, `submissions/${submissionId}`);
      }
    },
    [showToast]
  );

  const reviewSubmission = useCallback(
    async (
      submission: SubmissionItem,
      decision: Exclude<SubmissionStatus, 'pending'>,
      reviewNote: string
    ) => {
      if (!auth.currentUser) return;
      try {
        const batch = writeBatch(db);
        const subRef = doc(db, 'submissions', submission.id);
        let publishedPlatformId = submission.publishedPlatformId || '';

        if (decision === 'approved') {
          publishedPlatformId = `plat-${Date.now().toString(36)}-${Math.random()
            .toString(36)
            .slice(2, 5)}`;
          const platRef = doc(db, 'platforms', publishedPlatformId);
          const platPayload = sanitizePlatformPayload({
            name: submission.platformName,
            url: submission.url,
            description: submission.description,
            logoUrl: submission.logoUrl,
            sectionId: submission.sectionId,
            sectionName: submission.sectionName,
            categoryId: '',
            categoryName: '',
            subject: submission.specialty,
            serviceType: 'مبادرة معلمة',
            targetAudience: submission.targetAudience,
            responsibleName: submission.teacherName,
            status: 'published',
            isFeatured: false,
            isNew: true,
            isDemo: false,
            order: fsPlatforms.length + 1,
          });
          batch.set(platRef, {
            ...platPayload,
            visitCount: 0,
            createdBy: auth.currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        batch.update(subRef, {
          status: decision,
          reviewNote: clampStr(reviewNote, 500),
          reviewedBy: auth.currentUser.uid,
          publishedPlatformId,
          updatedAt: serverTimestamp(),
        });

        await batch.commit();
        const msgMap: Record<Exclude<SubmissionStatus, 'pending'>, string> = {
          approved: 'تم قبول الطلب ونشر المنصة تلقائيًا في البوابة',
          rejected: 'تم رفض الطلب وإشعار المعلمة بالملاحظة',
          needs_revision: 'تمت إعادة الطلب للمعلمة لإجراء التعديلات المطلوبة',
        };
        showToast(msgMap[decision], 'success');
      } catch (err) {
        showToast('تعذر تنفيذ قرار المراجعة', 'error');
        handleFirestoreError(err, OperationType.WRITE, `submissions/${submission.id}`);
      }
    },
    [fsPlatforms.length, showToast]
  );

  const updateUserRole = useCallback(
    async (uid: string, role: UserRole, canReviewSubmissions: boolean, department: string) => {
      try {
        await updateDoc(doc(db, 'users', uid), {
          role,
          canReviewSubmissions: role === 'admin' ? true : role === 'teacher' ? false : canReviewSubmissions,
          department: clampStr(department, 120),
          updatedAt: serverTimestamp(),
        });
        showToast('تم تحديث صلاحيات المستخدم بنجاح', 'success');
      } catch (err) {
        showToast('تعذر تحديث صلاحيات المستخدم', 'error');
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [showToast]
  );

  const updateSiteSettings = useCallback(
    async (settings: SiteSettings) => {
      try {
        const clean = sanitizeSettingsPayload(settings);
        await setDoc(doc(db, 'settings', 'site'), {
          ...clean,
          updatedAt: serverTimestamp(),
        });
        showToast('تم حفظ إعدادات وهوية البوابة بنجاح', 'success');
      } catch (err) {
        showToast('تعذر حفظ إعدادات البوابة', 'error');
        handleFirestoreError(err, OperationType.WRITE, 'settings/site');
      }
    },
    [showToast]
  );

  const value: PortalContextValue = {
    user,
    userProfile,
    authLoading,
    dataLoading,
    isAdmin,
    isEditor,
    canReview,
    isBootstrappedAdmin,
    sections,
    categories,
    platforms,
    publishedPlatforms,
    submissions,
    usersList,
    siteSettings,
    favorites,
    hasFirestoreData: hasFirestoreSections,
    toasts,
    showToast,
    dismissToast,
    signInWithGoogle,
    signOutUser,
    toggleFavorite,
    recordPlatformVisit,
    seedInitialData,
    clearDemoPlatforms,
    addPlatform,
    updatePlatform,
    deletePlatform,
    togglePlatformStatus,
    reorderPlatforms,
    addSection,
    updateSection,
    deleteSection,
    reorderSections,
    addCategory,
    updateCategory,
    deleteCategory,
    submitTeacherPlatform,
    reviseTeacherSubmission,
    reviewSubmission,
    updateUserRole,
    updateSiteSettings,
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
