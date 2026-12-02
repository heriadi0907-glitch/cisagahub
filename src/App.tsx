import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutCisagaHubSection } from './components/AboutCisagaHubSection';
import { AdminLoginView } from './components/AdminLoginView';
import { AdminPanelView } from './components/AdminPanelView';
import { CatalogSection } from './components/CatalogSection';
import { ContactSection, type ContactPrefillDraft } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeriadiCreativeSection } from './components/HeriadiCreativeSection';
import { HeroSection } from './components/HeroSection';
import { JelajahCisagaSection } from './components/JelajahCisagaSection';
import { Navbar } from './components/Navbar';
import { PartnerRegistrationSection } from './components/PartnerRegistrationSection';
import { PremiumTopSection } from './components/PremiumTopSection';
import { SavedPromoPage } from './components/SavedPromoPage';
import { TestimonialsSection } from './components/TestimonialsSection';
import { TourismDetailPage } from './components/TourismDetailPage';
import { UmkmDetailPage } from './components/UmkmDetailPage';
import { VillageExplorerSection } from './components/VillageExplorerSection';
import { CISAGA_VILLAGES } from './data/cisagaData';
import { auth, googleProvider } from './firebase';
import {
  createAdminListingInFirestore,
  createContactMessageInFirestore,
  createFreeRegistrationInFirestore,
  createTestimonialInFirestore,
  deleteAllListingsInFirestore,
  deleteContactInFirestore,
  deleteListingInFirestore,
  deleteTestimonialInFirestore,
  isAuthorizedAdminUser,
  purgeLegacySeededDataInFirestore,
  subscribeAllContactsAdmin,
  subscribeAllListingsAdmin,
  subscribeAllTestimonialsAdmin,
  subscribePublicActiveListings,
  subscribePublicTestimonials,
  toggleListingStatusInFirestore,
  toggleListingTierInFirestore,
  toggleTestimonialPublishInFirestore,
  updateAdminListingInFirestore,
  updateContactStatusInFirestore,
} from './services/firestoreService';
import {
  createTourismDestinationInFirestore,
  deleteTourismDestinationInFirestore,
  subscribeAllTourismAdmin,
  subscribePublicActiveTourism,
  subscribeTourismSyncLogsAdmin,
  syncGooglePlacesToFirestore,
  updateTourismDestinationInFirestore,
  updateTourismStatusInFirestore,
} from './services/tourismFirestoreService';
import type {
  TourismDestination,
  TourismDestinationFormData,
  TourismStatus,
  TourismSyncLog,
} from './types/tourism';
import type {
  AdminUmkmFormData,
  ContactMessage,
  ContactMessageFormData,
  ContactMessageStatus,
  CustomerTestimonial,
  CustomerTestimonialFormData,
  FreeRegistrationFormData,
  ProductCategory,
  SavedPromoItem,
  SortOption,
  UmkmListing,
  UmkmTier,
} from './types/umkm';
import {
  buildAppPath,
  getRoutePageTitle,
  parseRouteFromLocation,
  type AppRoute,
} from './utils/appRoutes';
import { prepareFirestoreImageDataUrl } from './utils/imageUploadClient';
import {
  filterAndSortListings,
  getContactStatusLabel,
  getPremiumTopListings,
  isListingSaved,
  removeSavedPromoItem,
  saveListingToPromo,
  toggleQuickSaveListing,
} from './utils/umkmLogic';

gsap.registerPlugin(ScrollTrigger);

const SAVED_STORAGE_KEY = 'hera_umkm_saved_v2';

function formatFirebaseAuthError(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: string }).code)
      : '';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'domain ini';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `Domain "${hostname}" belum terdaftar di Firebase Console -> Authentication -> Settings -> Authorized domains. Tambahkan domain ini agar login Google aktif.`;
    case 'auth/popup-blocked':
      return 'Popup login Google diblokir oleh browser. Izinkan popup untuk situs ini lalu coba lagi.';
    case 'auth/popup-closed-by-user':
      return 'Jendela login Google ditutup sebelum proses selesai. Silakan coba lagi.';
    case 'auth/network-request-failed':
      return 'Koneksi ke server autentikasi terputus. Periksa jaringan internet Anda lalu coba lagi.';
    default:
      return error instanceof Error && error.message
        ? error.message
        : 'Gagal masuk ke Panel Admin. Silakan coba lagi.';
  }
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined'
      ? parseRouteFromLocation(window.location.pathname, window.location.hash)
      : { page: 'beranda' }
  );
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('Semua');
  const [tierFilter, setTierFilter] = useState<'all' | UmkmTier>('all');
  const [selectedVillage, setSelectedVillage] = useState<string>('Semua Desa');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [feedbackHasSavedAction, setFeedbackHasSavedAction] = useState<boolean>(false);
  const [contactPrefillDraft, setContactPrefillDraft] = useState<ContactPrefillDraft | null>(null);

  // Firestore-backed UMKM listings, Jelajah Cisaga tourism & admin inbox messages
  const [publicListings, setPublicListings] = useState<UmkmListing[]>([]);
  const [isListingsLoaded, setIsListingsLoaded] = useState<boolean>(false);
  const [adminListings, setAdminListings] = useState<UmkmListing[]>([]);
  const [adminMessages, setAdminMessages] = useState<ContactMessage[]>([]);
  const [publicTestimonials, setPublicTestimonials] = useState<CustomerTestimonial[]>([]);
  const [adminTestimonials, setAdminTestimonials] = useState<CustomerTestimonial[]>([]);
  const [publicTourism, setPublicTourism] = useState<TourismDestination[]>([]);
  const [isTourismLoaded, setIsTourismLoaded] = useState<boolean>(false);
  const [adminTourism, setAdminTourism] = useState<TourismDestination[]>([]);
  const [tourismSyncLogs, setTourismSyncLogs] = useState<TourismSyncLog[]>([]);

  // Firebase Auth state for Admin Panel
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState<boolean>(false);

  const [savedItems, setSavedItems] = useState<SavedPromoItem[]>(() => {
    try {
      const saved = localStorage.getItem(SAVED_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as SavedPromoItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedItems]);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => {
      setFeedbackMessage(null);
      setFeedbackHasSavedAction(false);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  // Public real-time Firestore subscription for active UMKM listings, testimonials & Jelajah Cisaga
  useEffect(() => {
    const unsubscribeListings = subscribePublicActiveListings((listings) => {
      setPublicListings(listings);
      setIsListingsLoaded(true);
    });
    const unsubscribeTestimonials = subscribePublicTestimonials((testimonials) => {
      setPublicTestimonials(testimonials);
    });
    const unsubscribeTourism = subscribePublicActiveTourism((destinations) => {
      setPublicTourism(destinations);
      setIsTourismLoaded(true);
    });
    return () => {
      unsubscribeListings();
      unsubscribeTestimonials();
      unsubscribeTourism();
    };
  }, []);

  // Firebase Auth listener - strictly allow only BOOTSTRAPPED_ADMIN_EMAIL
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setFirebaseUser(null);
        setIsAuthorizedAdmin(false);
        setAdminListings([]);
        setAdminMessages([]);
        setAdminTestimonials([]);
        setIsAuthReady(true);
        return;
      }

      setIsAuthReady(false);
      void isAuthorizedAdminUser(user).then(async (allowed) => {
        if (!allowed) {
          const deniedEmail = user.email ?? 'Akun ini';
          try {
            await signOut(auth);
          } catch {
            // Ignore sign-out errors during unauthorized cleanup
          }
          setFirebaseUser(null);
          setIsAuthorizedAdmin(false);
          setAdminListings([]);
          setAdminMessages([]);
          setAdminTestimonials([]);
          setAdminTourism([]);
          setTourismSyncLogs([]);
          setAuthError(
            `Akses ditolak. Akun ${deniedEmail} tidak memiliki izin akses Panel Admin.`
          );
          setIsAuthReady(true);
          return;
        }

        setFirebaseUser(user);
        setIsAuthorizedAdmin(true);
        setAuthError(null);
        setIsAuthReady(true);
      });
    });
    return () => unsubscribe();
  }, []);

  // Admin-only real-time Firestore subscriptions (only active once authenticated & authorized)
  useEffect(() => {
    if (!isAuthReady || !isAuthorizedAdmin) return;

    void purgeLegacySeededDataInFirestore();
    const unsubscribeListings = subscribeAllListingsAdmin((listings) => {
      setAdminListings(listings);
    });
    const unsubscribeContacts = subscribeAllContactsAdmin((messages) => {
      setAdminMessages(messages);
    });
    const unsubscribeTestimonials = subscribeAllTestimonialsAdmin((testimonials) => {
      setAdminTestimonials(testimonials);
    });
    const unsubscribeTourism = subscribeAllTourismAdmin((destinations) => {
      setAdminTourism(destinations);
    });
    const unsubscribeSyncLogs = subscribeTourismSyncLogsAdmin((logs) => {
      setTourismSyncLogs(logs);
    });

    return () => {
      unsubscribeListings();
      unsubscribeContacts();
      unsubscribeTestimonials();
      unsubscribeTourism();
      unsubscribeSyncLogs();
    };
  }, [isAuthReady, isAuthorizedAdmin]);

  const premiumListings = useMemo(() => getPremiumTopListings(publicListings), [publicListings]);

  const regulerActiveCount = useMemo(
    () => publicListings.filter((item) => item.tier === 'reguler').length,
    [publicListings]
  );

  const filteredCatalogListings = useMemo(
    () =>
      filterAndSortListings(publicListings, {
        category: selectedCategory,
        tierFilter,
        village: selectedVillage,
        query: searchQuery,
        sortBy,
      }),
    [publicListings, selectedCategory, tierFilter, selectedVillage, searchQuery, sortBy]
  );

  const totalDisplayedUmkm = publicListings.length;

  const activeDetailListing = useMemo(() => {
    if (currentRoute.page !== 'umkm-detail') return null;
    return publicListings.find((item) => item.id === currentRoute.listingId) ?? null;
  }, [currentRoute, publicListings]);

  const activeDetailDestination = useMemo(() => {
    if (currentRoute.page !== 'jelajah-detail') return null;
    return publicTourism.find((item) => item.id === currentRoute.destinationId) ?? null;
  }, [currentRoute, publicTourism]);

  const navigateToRoute = useCallback((route: AppRoute, options?: { replace?: boolean }) => {
    setFeedbackMessage(null);
    setFeedbackHasSavedAction(false);
    if (route.page === 'admin') {
      setAuthError(null);
    }

    setCurrentRoute(route);

    if (typeof window !== 'undefined') {
      const targetPath = buildAppPath(route);
      const currentFull = `${window.location.pathname}${window.location.hash}`;
      if (currentFull !== targetPath) {
        if (options?.replace) {
          window.history.replaceState({}, '', targetPath);
        } else {
          window.history.pushState({}, '', targetPath);
        }
      }

      if (route.page === 'layanan-website' && route.sectionHash) {
        const hashId = route.sectionHash;
        window.requestAnimationFrame(() => {
          const el = document.getElementById(hashId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
          ScrollTrigger.refresh();
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
        window.requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      }
    }
  }, []);

  // Update document.title cleanly for each dedicated page
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (currentRoute.page === 'umkm-detail' && activeDetailListing) {
      document.title = `${activeDetailListing.productName} — ${activeDetailListing.businessName} | CISAGA HUB`;
      return;
    }
    if (currentRoute.page === 'jelajah-detail' && activeDetailDestination) {
      document.title = `${activeDetailDestination.name} — Jelajah Cisaga | CISAGA HUB`;
      return;
    }
    document.title = getRoutePageTitle(currentRoute);
  }, [currentRoute, activeDetailListing, activeDetailDestination]);

  // Normalize initial hash URLs (e.g. /#katalog) into dedicated clean pathnames
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname === '/' && window.location.hash) {
      const parsed = parseRouteFromLocation(window.location.pathname, window.location.hash);
      if (parsed.page !== 'beranda') {
        navigateToRoute(parsed, { replace: true });
      }
    }
  }, [navigateToRoute]);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromLocation(window.location.pathname, window.location.hash);
      if (parsed.page === 'admin') {
        setFeedbackMessage(null);
        setAuthError(null);
      }
      setCurrentRoute(parsed);
      window.scrollTo({ top: 0, behavior: 'auto' });
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleOpenUmkmDetail = (listing: UmkmListing) => {
    navigateToRoute({ page: 'umkm-detail', listingId: listing.id });
  };

  const handleOpenUmkmDetailById = (listingId: string) => {
    navigateToRoute({ page: 'umkm-detail', listingId });
  };

  const handleOpenTourismDetail = (destination: TourismDestination) => {
    navigateToRoute({ page: 'jelajah-detail', destinationId: destination.id });
  };

  const handleGoogleSignIn = async () => {
    setIsAuthSubmitting(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const allowed = await isAuthorizedAdminUser(result.user);
      if (!allowed) {
        const deniedEmail = result.user.email ?? 'Akun ini';
        await signOut(auth);
        setIsAuthorizedAdmin(false);
        setFirebaseUser(null);
        setAuthError(
          `Akses ditolak. Akun ${deniedEmail} tidak memiliki izin akses Panel Admin.`
        );
      } else {
        setFeedbackMessage('Login admin berhasil.');
      }
    } catch (error) {
      setAuthError(formatFirebaseAuthError(error));
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleAdminLogout = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
      setIsAuthorizedAdmin(false);
      setAdminListings([]);
      setAdminMessages([]);
      setAdminTestimonials([]);
      setAdminTourism([]);
      setTourismSyncLogs([]);
      setFeedbackMessage('Sesi admin telah diakhiri.');
    } catch {
      setFeedbackMessage('Gagal keluar dari sesi admin.');
    }
  };

  const handleSaveFromDetailPage = (listing: UmkmListing, variantId: string) => {
    const alreadySaved = isListingSaved(savedItems, listing.id, variantId);
    setSavedItems((prev) => saveListingToPromo(prev, listing, variantId));
    setFeedbackHasSavedAction(true);
    setFeedbackMessage(
      alreadySaved
        ? `${listing.productName} sudah ada di daftar minat.`
        : `${listing.productName} disimpan ke daftar minat.`
    );
  };

  const handleToggleQuickSave = (listing: UmkmListing) => {
    const wasSaved = isListingSaved(savedItems, listing.id);
    setSavedItems((prev) => toggleQuickSaveListing(prev, listing));
    setFeedbackHasSavedAction(true);
    setFeedbackMessage(
      wasSaved
        ? `${listing.productName} dihapus dari daftar minat.`
        : `${listing.productName} disimpan ke daftar minat.`
    );
  };

  const handleRemoveSavedItem = (listingId: string, variantId: string) => {
    setSavedItems((prev) => removeSavedPromoItem(prev, listingId, variantId));
  };

  const handleFilterByVillage = (villageName: string) => {
    setSelectedVillage(villageName);
    setSelectedCategory('Semua');
    setTierFilter('all');
    navigateToRoute({ page: 'katalog' });
  };

  const handleResetAllFilters = () => {
    setSelectedCategory('Semua');
    setTierFilter('all');
    setSelectedVillage('Semua Desa');
    setSearchQuery('');
    setSortBy('featured');
  };

  const handleRegisterFreeUmkm = async (
    data: FreeRegistrationFormData
  ): Promise<UmkmListing> => {
    return createFreeRegistrationInFirestore(data);
  };

  const handleAdminCreate = async (data: AdminUmkmFormData) => {
    const created = await createAdminListingInFirestore(data);
    setFeedbackMessage(
      `${created.businessName} (${created.tier === 'premium' ? 'Premium' : 'Reguler Free'}) berhasil ditambahkan.`
    );
  };

  const handleAdminUpdate = async (id: string, data: AdminUmkmFormData) => {
    const target = adminListings.find((item) => item.id === id);
    if (!target) {
      throw new Error('Data UMKM tidak ditemukan.');
    }
    await updateAdminListingInFirestore(target, data);
    setFeedbackMessage(`Data ${data.businessName} berhasil diperbarui.`);
  };

  const handleAdminToggleTier = async (id: string) => {
    const target = adminListings.find((item) => item.id === id);
    if (!target) return;
    const nextTier = await toggleListingTierInFirestore(target);
    const nextTierLabel = nextTier === 'premium' ? 'Premium (Paling Atas)' : 'Reguler (Free)';
    setFeedbackMessage(`${target.businessName} diubah ke paket ${nextTierLabel}.`);
  };

  const handleAdminCycleStatus = async (id: string) => {
    const target = adminListings.find((item) => item.id === id);
    if (!target) return;
    const nextStatus = await toggleListingStatusInFirestore(target);
    setFeedbackMessage(`Status ${target.businessName} diubah menjadi ${nextStatus}.`);
  };

  const handleAdminDelete = async (id: string) => {
    const target = adminListings.find((i) => i.id === id);
    await deleteListingInFirestore(id);
    setSavedItems((prev) => prev.filter((item) => item.listingId !== id));
    if (target) {
      setFeedbackMessage(`${target.businessName} dihapus dari daftar UMKM.`);
    }
  };

  const handleAdminDeleteAll = async () => {
    const count = await deleteAllListingsInFirestore();
    setSavedItems([]);
    setFeedbackMessage(
      count > 0
        ? `Semua ${count} data UMKM berhasil dihapus.`
        : 'Daftar UMKM sudah kosong.'
    );
  };

  const handleAdminUploadImage = async (file: File): Promise<string> => {
    return prepareFirestoreImageDataUrl(file);
  };

  const handlePrefillServiceInquiry = (subject: string, message: string) => {
    setContactPrefillDraft({ subject, message, token: Date.now() });
    navigateToRoute({ page: 'hubungi' });
    setFeedbackHasSavedAction(false);
    setFeedbackMessage(
      'Pesan pemesanan telah disiapkan di formulir Hubungi Saya (nomor WhatsApp pengelola belum dikonfigurasi di sistem).'
    );
  };

  const handleSubmitContactMessage = async (
    data: ContactMessageFormData
  ): Promise<ContactMessage> => {
    const saved = await createContactMessageInFirestore(data);
    setFeedbackHasSavedAction(false);
    setFeedbackMessage('Pesan berhasil dikirim ke Portal Admin.');
    return saved;
  };

  const handleUpdateMessageStatus = async (
    id: string,
    status: ContactMessageStatus
  ): Promise<void> => {
    const target = adminMessages.find((m) => m.id === id);
    await updateContactStatusInFirestore(id, status);
    if (target) {
      setFeedbackMessage(
        `Status pesan dari ${target.name} diubah menjadi ${getContactStatusLabel(status)}.`
      );
    }
  };

  const handleDeleteMessage = async (id: string): Promise<void> => {
    const target = adminMessages.find((m) => m.id === id);
    await deleteContactInFirestore(id);
    if (target) {
      setFeedbackMessage(`Pesan dari ${target.name} telah dihapus.`);
    }
  };

  const handleRefreshMessages = async (): Promise<void> => {
    setFeedbackMessage('Kotak masuk disinkronkan secara langsung dengan database.');
  };

  const handleCreateTestimonial = async (data: CustomerTestimonialFormData): Promise<void> => {
    const created = await createTestimonialInFirestore(data, adminListings);
    setFeedbackMessage(`Testimoni dari ${created.customerName} untuk ${created.umkmName} disimpan.`);
  };

  const handleToggleTestimonialPublish = async (id: string): Promise<void> => {
    const target = adminTestimonials.find((t) => t.id === id);
    if (!target) return;
    const nextPublished = await toggleTestimonialPublishInFirestore(target);
    setFeedbackMessage(
      nextPublished
        ? `Testimoni dari ${target.customerName} ditayangkan di halaman Testimoni.`
        : `Testimoni dari ${target.customerName} disembunyikan dari publik.`
    );
  };

  const handleDeleteTestimonial = async (id: string): Promise<void> => {
    const target = adminTestimonials.find((t) => t.id === id);
    await deleteTestimonialInFirestore(id);
    if (target) {
      setFeedbackMessage(`Testimoni dari ${target.customerName} telah dihapus.`);
    }
  };

  const handleCreateTourism = async (data: TourismDestinationFormData): Promise<void> => {
    const created = await createTourismDestinationInFirestore(data);
    setFeedbackMessage(`Destinasi ${created.name} (${created.village}) berhasil disimpan.`);
  };

  const handleUpdateTourism = async (
    id: string,
    data: TourismDestinationFormData
  ): Promise<void> => {
    const target = adminTourism.find((t) => t.id === id);
    if (!target) throw new Error('Destinasi wisata tidak ditemukan.');
    await updateTourismDestinationInFirestore(target, data);
    setFeedbackMessage(`Destinasi ${data.name} berhasil diperbarui.`);
  };

  const handleChangeTourismStatus = async (
    id: string,
    nextStatus: TourismStatus
  ): Promise<void> => {
    const target = adminTourism.find((t) => t.id === id);
    if (!target) return;
    await updateTourismStatusInFirestore(target, nextStatus);
    setFeedbackMessage(`Status ${target.name} diubah menjadi ${nextStatus}.`);
  };

  const handleDeleteTourism = async (id: string): Promise<void> => {
    const target = adminTourism.find((t) => t.id === id);
    await deleteTourismDestinationInFirestore(id);
    if (target) {
      setFeedbackMessage(`Destinasi ${target.name} telah dihapus.`);
    }
  };

  const handleSyncGooglePlaces = async (): Promise<void> => {
    try {
      const result = await syncGooglePlacesToFirestore(
        adminTourism,
        firebaseUser?.email || 'admin',
        'manual'
      );
      if (!result.response.configured) {
        setFeedbackMessage(result.response.message);
      } else {
        setFeedbackMessage(
          `Sinkronisasi selesai: ${result.addedPendingCount} kandidat baru (Menunggu Verifikasi), ${result.updatedCount} diperbarui, ${result.flaggedCount} ditandai.`
        );
      }
    } catch (err) {
      setFeedbackMessage(
        err instanceof Error ? err.message : 'Gagal menjalankan sinkronisasi Google Maps.'
      );
    }
  };

  const renderDedicatedPage = () => {
    switch (currentRoute.page) {
      case 'admin':
        return isAuthReady && isAuthorizedAdmin ? (
          <AdminPanelView
            adminUsername={firebaseUser?.email || 'admin'}
            listings={adminListings}
            messages={adminMessages}
            testimonials={adminTestimonials}
            villages={CISAGA_VILLAGES}
            onCreateListing={handleAdminCreate}
            onUpdateListing={handleAdminUpdate}
            onUploadImage={handleAdminUploadImage}
            onToggleTier={handleAdminToggleTier}
            onCycleStatus={handleAdminCycleStatus}
            onDeleteListing={handleAdminDelete}
            onDeleteAllListings={handleAdminDeleteAll}
            onUpdateMessageStatus={handleUpdateMessageStatus}
            onDeleteMessage={handleDeleteMessage}
            onRefreshMessages={handleRefreshMessages}
            onCreateTestimonial={handleCreateTestimonial}
            onToggleTestimonialPublish={handleToggleTestimonialPublish}
            onDeleteTestimonial={handleDeleteTestimonial}
            tourismDestinations={adminTourism}
            tourismSyncLogs={tourismSyncLogs}
            onCreateTourism={handleCreateTourism}
            onUpdateTourism={handleUpdateTourism}
            onChangeTourismStatus={handleChangeTourismStatus}
            onDeleteTourism={handleDeleteTourism}
            onSyncGooglePlaces={handleSyncGooglePlaces}
            onLogout={handleAdminLogout}
          />
        ) : (
          <AdminLoginView
            isLoading={!isAuthReady}
            signedInEmail={firebaseUser?.email ?? null}
            isUnauthorizedUser={Boolean(isAuthReady && firebaseUser && !isAuthorizedAdmin)}
            errorMessage={authError}
            isSubmitting={isAuthSubmitting}
            onGoogleSignIn={handleGoogleSignIn}
            onSignOut={handleAdminLogout}
            onBackToPublic={() => navigateToRoute({ page: 'beranda' })}
          />
        );

      case 'beranda':
        return (
          <HeroSection
            totalPartnerCount={totalDisplayedUmkm}
            premiumCount={premiumListings.length}
            regulerCount={regulerActiveCount}
            villages={CISAGA_VILLAGES}
            listings={publicListings}
            onSelectListing={handleOpenUmkmDetail}
            onExplorePremium={() => navigateToRoute({ page: 'umkm-premium' })}
            onRegisterFreeUmkm={() => navigateToRoute({ page: 'daftar-mitra' })}
          />
        );

      case 'umkm-premium':
        return (
          <PremiumTopSection
            premiumListings={premiumListings}
            savedItems={savedItems}
            onSelectListing={handleOpenUmkmDetail}
            onToggleSave={handleToggleQuickSave}
          />
        );

      case 'katalog':
        return (
          <CatalogSection
            listings={filteredCatalogListings}
            allActiveListings={publicListings}
            totalActiveCount={publicListings.length}
            savedItems={savedItems}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            tierFilter={tierFilter}
            onSelectTierFilter={setTierFilter}
            selectedVillage={selectedVillage}
            onResetVillage={() => setSelectedVillage('Semua Desa')}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onResetAll={handleResetAllFilters}
            onSelectListing={handleOpenUmkmDetail}
            onToggleSave={handleToggleQuickSave}
            onRegisterFreeUmkm={() => navigateToRoute({ page: 'daftar-mitra' })}
          />
        );

      case 'umkm-detail':
        return (
          <UmkmDetailPage
            listingId={currentRoute.listingId}
            listing={activeDetailListing}
            isLoaded={isListingsLoaded}
            savedItems={savedItems}
            onSaveListing={handleSaveFromDetailPage}
            onBackToCatalog={() => navigateToRoute({ page: 'katalog' })}
            onOpenSavedPage={() => navigateToRoute({ page: 'tersimpan' })}
          />
        );

      case 'direktori':
        return (
          <VillageExplorerSection
            villages={CISAGA_VILLAGES}
            listings={publicListings}
            onFilterByVillage={handleFilterByVillage}
            onSelectListing={handleOpenUmkmDetail}
          />
        );

      case 'jelajah':
        return (
          <JelajahCisagaSection
            destinations={publicTourism}
            onSelectDestination={handleOpenTourismDetail}
          />
        );

      case 'jelajah-detail':
        return (
          <TourismDetailPage
            destinationId={currentRoute.destinationId}
            destination={activeDetailDestination}
            isLoaded={isTourismLoaded}
            onBackToJelajah={() => navigateToRoute({ page: 'jelajah' })}
          />
        );

      case 'tentang':
        return (
          <AboutCisagaHubSection
            onOpenLayananWebsite={() => navigateToRoute({ page: 'layanan-website' })}
          />
        );

      case 'testimoni':
        return (
          <TestimonialsSection
            testimonials={publicTestimonials}
            onSelectUmkmById={handleOpenUmkmDetailById}
            onExploreCatalog={() => navigateToRoute({ page: 'katalog' })}
          />
        );

      case 'daftar-mitra':
        return (
          <PartnerRegistrationSection
            villages={CISAGA_VILLAGES}
            onRegisterFreeUmkm={handleRegisterFreeUmkm}
            onOpenAdmin={() => navigateToRoute({ page: 'admin' })}
          />
        );

      case 'layanan-website':
        return <HeriadiCreativeSection onPrefillContact={handlePrefillServiceInquiry} />;

      case 'hubungi':
        return (
          <ContactSection
            onSubmitContactMessage={handleSubmitContactMessage}
            prefillDraft={contactPrefillDraft}
          />
        );

      case 'tersimpan':
        return (
          <SavedPromoPage
            items={savedItems}
            onRemoveItem={handleRemoveSavedItem}
            onClearSaved={() => setSavedItems([])}
            onOpenUmkmById={handleOpenUmkmDetailById}
            onBackToCatalog={() => navigateToRoute({ page: 'katalog' })}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2744]">
      <Navbar
        currentPage={currentRoute.page}
        savedCount={savedItems.length}
        onNavigateRoute={navigateToRoute}
      />

      <main data-current-page={currentRoute.page} className="bg-[#F8FAFC]">
        {renderDedicatedPage()}
      </main>

      <Footer onNavigateRoute={navigateToRoute} className="flex-1" />

      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-md z-40 bg-[#0F2744] text-white text-sm px-4 py-3 rounded-lg shadow-lg border border-white/10 flex items-center justify-between gap-3"
        >
          <span>{feedbackMessage}</span>
          {currentRoute.page !== 'admin' &&
            currentRoute.page !== 'tersimpan' &&
            feedbackHasSavedAction && (
              <button
                type="button"
                onClick={() => {
                  setFeedbackMessage(null);
                  setFeedbackHasSavedAction(false);
                  navigateToRoute({ page: 'tersimpan' });
                }}
                className="text-xs font-semibold text-[#FDBA74] hover:underline whitespace-nowrap cursor-pointer"
              >
                Lihat Daftar
              </button>
            )}
        </div>
      )}
    </div>
  );
}
