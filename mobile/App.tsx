import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

import { SplashScreen } from './src/screens/SplashScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { CameraScanner } from './src/components/CameraScanner';
import { ProductResultScreen } from './src/screens/ProductResultScreen';
import { DetailedAnalysisScreen } from './src/screens/DetailedAnalysisScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { SavedScreen } from './src/screens/SavedScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';

import { ProductData } from './src/types/product';
import { HealthScoreResult, ScanHistoryItem } from './src/types/scoring';
import { UserProfile } from './src/types/user';
import { storageService, DEFAULT_USER_PROFILE } from './src/services/storageService';
import { authService } from './src/services/authService';
import { fetchProductByBarcode } from './src/services/openFoodFacts';
import { calculateHealthScore } from './src/services/scoringEngine';
import { SAMPLE_PRODUCTS } from './src/data/sampleProducts';

export default function App() {
  const [screen, setScreen] = useState<
    'splash' | 'auth' | 'onboarding' | 'home' | 'scanner' | 'product_result' | 'detailed_analysis' | 'history' | 'saved' | 'profile'
  >('splash');

  const [currentTab, setCurrentTab] = useState<'home' | 'history' | 'saved' | 'profile'>('home');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const [currentProduct, setCurrentProduct] = useState<ProductData | null>(null);
  const [currentScoreResult, setCurrentScoreResult] = useState<HealthScoreResult | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [notFoundBarcode, setNotFoundBarcode] = useState<string | null>(null);
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Manual Form States
  const [manName, setManName] = useState('');
  const [manBrand, setManBrand] = useState('');
  const [manCalories, setManCalories] = useState('');
  const [manProtein, setManProtein] = useState('');
  const [manCarbs, setManCarbs] = useState('');
  const [manSugar, setManSugar] = useState('');
  const [manFat, setManFat] = useState('');
  const [manSatFat, setManSatFat] = useState('');
  const [manSodium, setManSodium] = useState('');
  const [manFiber, setManFiber] = useState('');
  const [manIngredients, setManIngredients] = useState('');

  useEffect(() => {
    async function init() {
      let profile = await storageService.getUserProfile();
      if (!profile) {
        profile = DEFAULT_USER_PROFILE;
        await storageService.saveUserProfile(profile);
      }
      setUserProfile(profile);

      let history = await storageService.getScanHistory();
      if (history.length === 0) {
        const nutella = SAMPLE_PRODUCTS['3017620422003'];
        const oats = SAMPLE_PRODUCTS['030000010204'];
        const s1 = calculateHealthScore(nutella, profile);
        const s2 = calculateHealthScore(oats, profile);
        await storageService.addScanHistoryItem(nutella, s1);
        await storageService.addScanHistoryItem(oats, s2);
        history = await storageService.getScanHistory();
      }
      setScanHistory(history);
      setSavedIds(await storageService.getSavedProductIds());
    }
    init();
  }, []);

  const handleSplashFinish = async () => {
    const session = await authService.getCurrentSession();
    if (session) {
      setScreen('home');
      setCurrentTab('home');
    } else {
      setScreen('auth');
    }
  };

  const handleAuthSuccess = async (isNew: boolean) => {
    const profile = await storageService.getUserProfile();
    setUserProfile(profile);
    if (isNew || !profile?.consentStatus) {
      setScreen('onboarding');
    } else {
      setScreen('home');
      setCurrentTab('home');
    }
  };

  const handleBarcodeScanned = async (barcode: string) => {
    setIsAnalyzing(true);
    setNotFoundBarcode(null);

    try {
      const prod = await fetchProductByBarcode(barcode);
      if (prod) {
        const score = calculateHealthScore(prod, userProfile);
        await storageService.addScanHistoryItem(prod, score, userProfile?.id);
        const updatedHistory = await storageService.getScanHistory();
        setScanHistory(updatedHistory);

        setCurrentProduct(prod);
        setCurrentScoreResult(score);
        setIsAnalyzing(false);
        setScreen('product_result');
      } else {
        setIsAnalyzing(false);
        setNotFoundBarcode(barcode);
      }
    } catch (_) {
      setIsAnalyzing(false);
      setNotFoundBarcode(barcode);
    }
  };

  const handleManualSubmit = async () => {
    if (!manName.trim() || !manBrand.trim()) return;

    const newProd: ProductData = {
      id: `man_${Date.now()}`,
      barcode: notFoundBarcode || `MAN_${Date.now()}`,
      productName: manName.trim(),
      brand: manBrand.trim(),
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80',
      category: 'Manual Entry',
      ingredientsText: manIngredients.trim(),
      ingredientsList: manIngredients.split(/[,;\n]/).map(s => s.trim().toLowerCase()).filter(Boolean),
      nutrientsPer100g: {
        calories: Number(manCalories) || 0,
        protein: Number(manProtein) || 0,
        carbohydrates: Number(manCarbs) || 0,
        totalSugar: Number(manSugar) || 0,
        totalFat: Number(manFat) || 0,
        saturatedFat: Number(manSatFat) || 0,
        sodium: Number(manSodium) || 0,
        fiber: Number(manFiber) || 0,
      },
      allergens: [],
      labels: ['Manual Entry'],
      dataSource: 'manual',
      completeness: 85,
    };

    setIsManualModalOpen(false);
    const score = calculateHealthScore(newProd, userProfile);
    await storageService.addScanHistoryItem(newProd, score, userProfile?.id);
    setScanHistory(await storageService.getScanHistory());

    setCurrentProduct(newProd);
    setCurrentScoreResult(score);
    setScreen('product_result');
  };

  const handleToggleSave = async (barcode: string) => {
    await storageService.toggleSaveProduct(barcode);
    setSavedIds(await storageService.getSavedProductIds());
    setScanHistory(await storageService.getScanHistory());
  };

  const handleProductSelect = (item: ScanHistoryItem) => {
    const score = calculateHealthScore(item.product, userProfile);
    setCurrentProduct(item.product);
    setCurrentScoreResult(score);
    setScreen('product_result');
  };

  const showBottomNav = ['home', 'history', 'saved', 'profile'].includes(screen);
  const savedList = scanHistory.filter(i => savedIds.includes(i.barcode));

  return (
    <View style={styles.appContainer}>
      <ExpoStatusBar style="light" />

      {screen === 'splash' && <SplashScreen onFinish={handleSplashFinish} />}
      {screen === 'auth' && <AuthScreen onAuthSuccess={handleAuthSuccess} />}
      {screen === 'onboarding' && (
        <OnboardingScreen
          onComplete={(p) => {
            setUserProfile(p);
            setScreen('home');
            setCurrentTab('home');
          }}
        />
      )}

      {screen === 'home' && (
        <HomeScreen
          user={userProfile}
          recentScans={scanHistory}
          savedCount={savedIds.length}
          onScanClick={() => setScreen('scanner')}
          onProductClick={handleProductSelect}
          onProfileClick={() => {
            setCurrentTab('profile');
            setScreen('profile');
          }}
          onViewAllHistory={() => {
            setCurrentTab('history');
            setScreen('history');
          }}
          onViewSaved={() => {
            setCurrentTab('saved');
            setScreen('saved');
          }}
        />
      )}

      {screen === 'scanner' && (
        <CameraScanner
          onScanSuccess={handleBarcodeScanned}
          onBack={() => {
            setScreen('home');
            setCurrentTab('home');
          }}
          onManualEntryClick={() => setIsManualModalOpen(true)}
        />
      )}

      {screen === 'product_result' && currentProduct && currentScoreResult && (
        <ProductResultScreen
          product={currentProduct}
          scoreResult={currentScoreResult}
          isSaved={savedIds.includes(currentProduct.barcode)}
          onBack={() => {
            setScreen('home');
            setCurrentTab('home');
          }}
          onSeeWhy={() => setScreen('detailed_analysis')}
          onToggleSave={() => handleToggleSave(currentProduct.barcode)}
          onScanAnother={() => setScreen('scanner')}
        />
      )}

      {screen === 'detailed_analysis' && currentProduct && currentScoreResult && (
        <DetailedAnalysisScreen
          product={currentProduct}
          scoreResult={currentScoreResult}
          onBack={() => setScreen('product_result')}
        />
      )}

      {screen === 'history' && (
        <HistoryScreen
          history={scanHistory}
          onProductClick={handleProductSelect}
          onDeleteItem={async (id) => {
            await storageService.removeScanHistoryItem(id);
            setScanHistory(await storageService.getScanHistory());
          }}
          onClearAll={async () => {
            await storageService.clearScanHistory();
            setScanHistory([]);
          }}
          onScanClick={() => setScreen('scanner')}
        />
      )}

      {screen === 'saved' && (
        <SavedScreen
          savedItems={savedList}
          onProductClick={handleProductSelect}
          onRemoveSaved={handleToggleSave}
          onScanClick={() => setScreen('scanner')}
        />
      )}

      {screen === 'profile' && (
        <ProfileScreen
          user={userProfile}
          onProfileUpdated={(u) => setUserProfile(u)}
          onLogout={() => setScreen('auth')}
        />
      )}

      {/* Native Bottom Tab Bar */}
      {showBottomNav && (
        <View style={styles.navBar}>
          {(['home', 'history', 'saved', 'profile'] as const).map((tab) => {
            const isActive = currentTab === tab;
            const labels: Record<string, string> = {
              home: 'Home',
              history: 'History',
              saved: 'Saved',
              profile: 'Profile',
            };
            const icons: Record<string, string> = {
              home: '🏠',
              history: '⏱️',
              saved: '🔖',
              profile: '👤',
            };

            return (
              <TouchableOpacity
                key={tab}
                style={styles.tabItem}
                onPress={() => {
                  setCurrentTab(tab);
                  setScreen(tab);
                }}
              >
                <Text style={{ fontSize: 16 }}>{icons[tab]}</Text>
                <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                  {labels[tab]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Analyzing Loading Overlay */}
      {isAnalyzing && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color="#F26A0A" />
          <Text style={styles.overlayTitle}>Analyzing your food...</Text>
          <Text style={styles.overlaySub}>
            Evaluating nutritional thresholds against your health profile.
          </Text>
        </View>
      )}

      {/* Product Not Found Modal */}
      <Modal visible={Boolean(notFoundBarcode)} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.dialogCard}>
            <Text style={{ fontSize: 36, marginBottom: 8 }}>🔍</Text>
            <Text style={styles.dialogTitle}>Product Not Found</Text>
            <Text style={styles.dialogDesc}>
              Barcode {notFoundBarcode} is not yet in the database.
            </Text>

            <TouchableOpacity
              style={styles.dialogBtn}
              onPress={() => {
                setNotFoundBarcode(null);
                setScreen('scanner');
              }}
            >
              <Text style={styles.dialogBtnText}>Try Scanning Again</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dialogBtn, { backgroundColor: '#262626', marginTop: 8 }]}
              onPress={() => {
                setNotFoundBarcode(null);
                setIsManualModalOpen(true);
              }}
            >
              <Text style={styles.dialogBtnText}>Enter Details Manually</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Manual Product Input Modal */}
      <Modal visible={isManualModalOpen} animationType="slide">
        <SafeAreaView style={styles.manualModal}>
          <View style={styles.manualHeader}>
            <Text style={styles.manualTitle}>Manual Food Entry</Text>
            <TouchableOpacity onPress={() => setIsManualModalOpen(false)}>
              <Text style={{ color: '#F26A0A', fontWeight: 'bold' }}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ padding: 20 }}>
            <Text style={styles.inputLabel}>Product Name *</Text>
            <TextInput style={styles.inputBox} value={manName} onChangeText={setManName} placeholder="e.g. Sourdough Bread" placeholderTextColor="#666" />

            <Text style={styles.inputLabel}>Brand *</Text>
            <TextInput style={styles.inputBox} value={manBrand} onChangeText={setManBrand} placeholder="e.g. Artisan Bakery" placeholderTextColor="#666" />

            <Text style={[styles.inputLabel, { marginTop: 12, color: '#F26A0A' }]}>Nutrients Per 100g</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Calories (kcal)</Text>
                <TextInput style={styles.inputBox} keyboardType="numeric" value={manCalories} onChangeText={setManCalories} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Protein (g)</Text>
                <TextInput style={styles.inputBox} keyboardType="numeric" value={manProtein} onChangeText={setManProtein} />
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Total Sugar (g)</Text>
                <TextInput style={styles.inputBox} keyboardType="numeric" value={manSugar} onChangeText={setManSugar} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Carbohydrates (g)</Text>
                <TextInput style={styles.inputBox} keyboardType="numeric" value={manCarbs} onChangeText={setManCarbs} />
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Saturated Fat (g)</Text>
                <TextInput style={styles.inputBox} keyboardType="numeric" value={manSatFat} onChangeText={setManSatFat} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Sodium (mg)</Text>
                <TextInput style={styles.inputBox} keyboardType="numeric" value={manSodium} onChangeText={setManSodium} />
              </View>
            </View>

            <Text style={[styles.inputLabel, { marginTop: 12 }]}>Ingredients Text</Text>
            <TextInput
              style={[styles.inputBox, { height: 70 }]}
              multiline
              value={manIngredients}
              onChangeText={setManIngredients}
              placeholder="e.g. Whole wheat flour, water, salt, yeast."
              placeholderTextColor="#666"
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleManualSubmit}>
              <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Compute Health Score</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    backgroundColor: '#101010',
  },
  navBar: {
    flexDirection: 'row',
    backgroundColor: '#161616',
    borderTopWidth: 1,
    borderColor: '#262626',
    paddingVertical: 10,
    justifyContent: 'space-around',
  },
  tabItem: {
    alignItems: 'center',
  },
  tabLabel: {
    color: '#888',
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#F26A0A',
    fontWeight: 'bold',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  overlayTitle: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 16,
  },
  overlaySub: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },
  dialogCard: {
    backgroundColor: '#1C1C1C',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    borderWidth: 1,
    borderColor: '#333',
  },
  dialogTitle: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  dialogDesc: {
    color: '#999',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  dialogBtn: {
    width: '100%',
    backgroundColor: '#F26A0A',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  dialogBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
  manualModal: {
    flex: 1,
    backgroundColor: '#101010',
  },
  manualHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#222',
  },
  manualTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  inputLabel: {
    color: '#BBB',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  inputBox: {
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 10,
    color: '#FFF',
    fontSize: 12,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 10,
  },
  submitBtn: {
    backgroundColor: '#F26A0A',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 40,
  },
});
