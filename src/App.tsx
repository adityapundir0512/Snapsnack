import React, { useState, useEffect } from 'react';
import { MobileContainer } from './components/common/MobileContainer';
import { BottomNav, NavTab } from './components/common/BottomNav';
import { SplashScreen } from './screens/SplashScreen';
import { AuthScreen } from './screens/AuthScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { CameraScanner } from './components/scanner/CameraScanner';
import { ProductResultScreen } from './screens/ProductResultScreen';
import { DetailedAnalysisScreen } from './screens/DetailedAnalysisScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { SavedScreen } from './screens/SavedScreen';
import { ProfileScreen } from './screens/ProfileScreen';

import { ManualProductModal } from './components/modals/ManualProductModal';
import { ProductNotFoundModal } from './components/modals/ProductNotFoundModal';
import { PrivacyPolicyModal } from './components/modals/PrivacyPolicyModal';

import { ProductData } from './types/product';
import { HealthScoreResult, ScanHistoryItem } from './types/scoring';
import { UserProfile } from './types/user';
import { storageService, DEFAULT_USER_PROFILE } from './services/storageService';
import { authService } from './services/authService';
import { fetchProductByBarcode } from './services/openFoodFacts';
import { calculateHealthScore } from './services/scoringEngine';
import { SAMPLE_PRODUCTS } from './data/sampleProducts';
import { Sparkles, Loader2 } from 'lucide-react';

export function App() {
  const [activeScreen, setActiveScreen] = useState<
    'splash' | 'auth' | 'onboarding' | 'home' | 'scanner' | 'product_result' | 'detailed_analysis' | 'history' | 'saved' | 'profile'
  >('splash');

  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  // Active product being viewed
  const [currentProduct, setCurrentProduct] = useState<ProductData | null>(null);
  const [currentScoreResult, setCurrentScoreResult] = useState<HealthScoreResult | null>(null);

  // Loading & Modals
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [notFoundBarcode, setNotFoundBarcode] = useState<string | null>(null);
  const [isManualModalOpen, setIsManualModalOpen] = useState<boolean>(false);
  const [activeLegalModal, setActiveLegalModal] = useState<'privacy' | 'terms' | null>(null);

  // Initialize data on mount
  useEffect(() => {
    let profile = storageService.getUserProfile();
    if (!profile) {
      profile = DEFAULT_USER_PROFILE;
      storageService.saveUserProfile(profile);
    }
    setUserProfile(profile);

    // Initial seed of history if empty for showcase
    let history = storageService.getScanHistory();
    if (history.length === 0) {
      // Seed with 2 high quality sample scans
      const nutella = SAMPLE_PRODUCTS['3017620422003'];
      const oats = SAMPLE_PRODUCTS['030000010204'];
      const scoreNutella = calculateHealthScore(nutella, profile);
      const scoreOats = calculateHealthScore(oats, profile);
      storageService.addScanHistoryItem(nutella, scoreNutella);
      storageService.addScanHistoryItem(oats, scoreOats);
      history = storageService.getScanHistory();
    }
    setScanHistory(history);
    setSavedIds(storageService.getSavedProductIds());
  }, []);

  const handleSplashFinish = () => {
    if (authService.isAuthenticated()) {
      setActiveScreen('home');
      setCurrentTab('home');
    } else {
      setActiveScreen('auth');
    }
  };

  const handleAuthSuccess = (isNewUser: boolean) => {
    const profile = storageService.getUserProfile();
    setUserProfile(profile);
    if (isNewUser || !profile?.consentStatus) {
      setActiveScreen('onboarding');
    } else {
      setActiveScreen('home');
      setCurrentTab('home');
    }
  };

  const handleOnboardingComplete = (profile: UserProfile) => {
    setUserProfile(profile);
    // Recalculate any existing history with the new profile rules
    refreshScanHistory(profile);
    setActiveScreen('home');
    setCurrentTab('home');
  };

  const refreshScanHistory = (profile: UserProfile | null) => {
    const history = storageService.getScanHistory();
    setScanHistory(history);
    setSavedIds(storageService.getSavedProductIds());
  };

  // Barcode scanning handler
  const handleBarcodeScanned = async (barcode: string) => {
    setIsAnalyzing(true);
    setNotFoundBarcode(null);

    try {
      const product = await fetchProductByBarcode(barcode);
      if (product) {
        // Calculate deterministic score
        const scoreResult = calculateHealthScore(product, userProfile);
        // Persist to history
        storageService.addScanHistoryItem(product, scoreResult, userProfile?.id);
        refreshScanHistory(userProfile);

        setCurrentProduct(product);
        setCurrentScoreResult(scoreResult);
        setIsAnalyzing(false);
        setActiveScreen('product_result');
      } else {
        setIsAnalyzing(false);
        setNotFoundBarcode(barcode);
      }
    } catch (err) {
      console.error('Scan processing error:', err);
      setIsAnalyzing(false);
      setNotFoundBarcode(barcode);
    }
  };

  const handleManualProductSubmit = (product: ProductData) => {
    setIsManualModalOpen(false);
    const scoreResult = calculateHealthScore(product, userProfile);
    storageService.addScanHistoryItem(product, scoreResult, userProfile?.id);
    refreshScanHistory(userProfile);

    setCurrentProduct(product);
    setCurrentScoreResult(scoreResult);
    setActiveScreen('product_result');
  };

  const handleToggleSave = (barcode: string) => {
    storageService.toggleSaveProduct(barcode);
    setSavedIds(storageService.getSavedProductIds());
    setScanHistory(storageService.getScanHistory());
  };

  const handleProductSelect = (item: ScanHistoryItem) => {
    // Re-evaluate score with current profile version if profile changed
    const scoreResult = calculateHealthScore(item.product, userProfile);
    setCurrentProduct(item.product);
    setCurrentScoreResult(scoreResult);
    setActiveScreen('product_result');
  };

  const handleTabChange = (tab: NavTab) => {
    setCurrentTab(tab);
    if (tab === 'home') setActiveScreen('home');
    else if (tab === 'history') setActiveScreen('history');
    else if (tab === 'saved') setActiveScreen('saved');
    else if (tab === 'profile') setActiveScreen('profile');
  };

  const savedProductsList = scanHistory.filter((item) => savedIds.includes(item.barcode));

  const showBottomNav = ['home', 'history', 'saved', 'profile'].includes(activeScreen);

  return (
    <MobileContainer>
      {/* 1. Splash Screen */}
      {activeScreen === 'splash' && (
        <SplashScreen onFinish={handleSplashFinish} />
      )}

      {/* 2. Authentication Screen */}
      {activeScreen === 'auth' && (
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      )}

      {/* 3. Onboarding Screen */}
      {activeScreen === 'onboarding' && (
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      )}

      {/* 4. Home Dashboard */}
      {activeScreen === 'home' && (
        <HomeScreen
          user={userProfile}
          recentScans={scanHistory}
          savedCount={savedIds.length}
          onScanClick={() => setActiveScreen('scanner')}
          onProductClick={handleProductSelect}
          onProfileClick={() => {
            setCurrentTab('profile');
            setActiveScreen('profile');
          }}
          onViewAllHistory={() => {
            setCurrentTab('history');
            setActiveScreen('history');
          }}
          onViewSaved={() => {
            setCurrentTab('saved');
            setActiveScreen('saved');
          }}
        />
      )}

      {/* 5. Barcode Scanner Screen */}
      {activeScreen === 'scanner' && (
        <CameraScanner
          onScanSuccess={handleBarcodeScanned}
          onBack={() => {
            setActiveScreen('home');
            setCurrentTab('home');
          }}
          onManualEntryClick={() => setIsManualModalOpen(true)}
        />
      )}

      {/* 6. Product Result Screen */}
      {activeScreen === 'product_result' && currentProduct && currentScoreResult && (
        <ProductResultScreen
          product={currentProduct}
          scoreResult={currentScoreResult}
          isSaved={savedIds.includes(currentProduct.barcode)}
          onBack={() => {
            setActiveScreen('home');
            setCurrentTab('home');
          }}
          onSeeWhy={() => setActiveScreen('detailed_analysis')}
          onToggleSave={() => handleToggleSave(currentProduct.barcode)}
          onScanAnother={() => setActiveScreen('scanner')}
        />
      )}

      {/* 7. Detailed Product Analysis Screen */}
      {activeScreen === 'detailed_analysis' && currentProduct && currentScoreResult && (
        <DetailedAnalysisScreen
          product={currentProduct}
          scoreResult={currentScoreResult}
          onBack={() => setActiveScreen('product_result')}
        />
      )}

      {/* 8. Scan History Screen */}
      {activeScreen === 'history' && (
        <HistoryScreen
          history={scanHistory}
          onProductClick={handleProductSelect}
          onToggleSave={handleToggleSave}
          onDeleteItem={(id) => {
            storageService.removeScanHistoryItem(id);
            setScanHistory(storageService.getScanHistory());
          }}
          onClearAll={() => {
            storageService.clearScanHistory();
            setScanHistory([]);
          }}
          onScanClick={() => setActiveScreen('scanner')}
        />
      )}

      {/* 9. Saved Products Screen */}
      {activeScreen === 'saved' && (
        <SavedScreen
          savedItems={savedProductsList}
          onProductClick={handleProductSelect}
          onRemoveSaved={handleToggleSave}
          onScanClick={() => setActiveScreen('scanner')}
        />
      )}

      {/* 10. Profile & Settings Screen */}
      {activeScreen === 'profile' && (
        <ProfileScreen
          user={userProfile}
          onProfileUpdated={(updated) => {
            setUserProfile(updated);
            refreshScanHistory(updated);
          }}
          onOpenPrivacy={(type) => setActiveLegalModal(type)}
          onLogout={() => {
            authService.signOut();
            setActiveScreen('auth');
          }}
        />
      )}

      {/* Bottom Navigation */}
      {showBottomNav && (
        <BottomNav
          currentTab={currentTab}
          onTabChange={handleTabChange}
          savedCount={savedIds.length}
        />
      )}

      {/* 6.2 "Analyzing your food..." Animated Loading State Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center select-none font-poppins animate-in fade-in duration-200">
          <div className="relative w-20 h-20 flex items-center justify-center mb-5">
            <div className="absolute inset-0 rounded-full border-2 border-[#F26A0A]/20 animate-ping" />
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#F26A0A] to-[#8F350B] flex items-center justify-center shadow-orange-glow">
              <Loader2 className="w-8 h-8 text-white animate-spin" />
            </div>
          </div>
          <h3 className="text-lg font-bold text-[#F5F5F5] tracking-tight">
            Analyzing your food...
          </h3>
          <p className="text-xs text-[#929292] mt-1.5 max-w-xs leading-relaxed">
            Querying Open Food Facts & cross-referencing your health profile.
          </p>
          <div className="mt-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1C1C1C] border border-[#2A2A2A] text-[11px] text-[#F26A0A]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Deterministic Scoring Engine v1.4</span>
          </div>
        </div>
      )}

      {/* 6.3 Product Not Found Modal */}
      <ProductNotFoundModal
        barcode={notFoundBarcode || ''}
        isOpen={Boolean(notFoundBarcode)}
        onClose={() => setNotFoundBarcode(null)}
        onTryAgain={() => {
          setNotFoundBarcode(null);
          setActiveScreen('scanner');
        }}
        onManualEntry={() => {
          const code = notFoundBarcode || '';
          setNotFoundBarcode(null);
          setIsManualModalOpen(true);
        }}
      />

      {/* Manual Product Entry Modal */}
      <ManualProductModal
        initialBarcode={notFoundBarcode || ''}
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        onSubmit={handleManualProductSubmit}
      />

      {/* Legal & Medical Disclaimer Modal */}
      <PrivacyPolicyModal
        isOpen={Boolean(activeLegalModal)}
        type={activeLegalModal || 'privacy'}
        onClose={() => setActiveLegalModal(null)}
      />
    </MobileContainer>
  );
}

export default App;
