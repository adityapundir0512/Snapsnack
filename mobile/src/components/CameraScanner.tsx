import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  Modal,
  SafeAreaView,
  Animated,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SAMPLE_PRODUCTS } from '../data/sampleProducts';

interface CameraScannerProps {
  onScanSuccess: (barcode: string) => void;
  onBack: () => void;
  onManualEntryClick: () => void;
}

const { width } = Dimensions.get('window');

export const CameraScanner: React.FC<CameraScannerProps> = ({
  onScanSuccess,
  onBack,
  onManualEntryClick,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [torchOn, setTorchOn] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [showSamplesModal, setShowSamplesModal] = useState(false);
  const [scannedAlready, setScannedAlready] = useState(false);

  const laserAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(laserAnim, {
          toValue: 180,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(laserAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [laserAnim]);

  const handleBarcodeScanned = (result: { type: string; data: string }) => {
    if (scannedAlready || !result.data) return;
    setScannedAlready(true);
    onScanSuccess(result.data.trim());
  };

  const sampleList = Object.values(SAMPLE_PRODUCTS);

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconButton} onPress={onBack}>
          <Text style={styles.iconText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Scan Barcode</Text>
        <TouchableOpacity
          style={[styles.iconButton, torchOn && styles.iconActive]}
          onPress={() => setTorchOn(!torchOn)}
        >
          <Text style={[styles.iconText, torchOn && { color: '#FFF' }]}>⚡</Text>
        </TouchableOpacity>
      </View>

      {/* Camera Viewport or Permission fallback */}
      {permission?.granted ? (
        <View style={styles.cameraWrapper}>
          <CameraView
            style={StyleSheet.absoluteFillObject}
            facing="back"
            enableTorch={torchOn}
            barcodeScannerSettings={{
              barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'qr', 'code128'],
            }}
            onBarcodeScanned={scannedAlready ? undefined : handleBarcodeScanned}
          />

          {/* Central Frame & Laser */}
          <View style={styles.frameContainer}>
            <View style={styles.frameBox}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />

              <Animated.View
                style={[
                  styles.laser,
                  {
                    transform: [{ translateY: laserAnim }],
                  },
                ]}
              />
            </View>

            <View style={styles.hintBadge}>
              <Text style={styles.hintText}>Position barcode inside the frame</Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.permissionBox}>
          <Text style={styles.permTitle}>Camera Permission Required</Text>
          <Text style={styles.permDesc}>
            Allow camera access to scan food barcodes directly in Expo Go.
          </Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Grant Camera Permission</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Bottom Controls */}
      <View style={styles.bottomBar}>
        <View style={styles.inputRow}>
          <TextInput
            placeholder="Or enter barcode..."
            placeholderTextColor="#777"
            value={manualBarcode}
            onChangeText={setManualBarcode}
            keyboardType="number-pad"
            style={styles.textInput}
          />
          <TouchableOpacity
            style={[styles.goBtn, !manualBarcode.trim() && { opacity: 0.5 }]}
            disabled={!manualBarcode.trim()}
            onPress={() => onScanSuccess(manualBarcode.trim())}
          >
            <Text style={styles.goBtnText}>Scan</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.toolRow}>
          <TouchableOpacity
            style={styles.toolBtn}
            onPress={() => setShowSamplesModal(true)}
          >
            <Text style={styles.toolBtnText}>✨ Sample Products ({sampleList.length})</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.toolBtn}
            onPress={onManualEntryClick}
          >
            <Text style={styles.toolBtnText}>Manual Entry</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Sample Products Modal */}
      <Modal visible={showSamplesModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Packaged Food Samples</Text>
              <TouchableOpacity onPress={() => setShowSamplesModal(false)}>
                <Text style={{ color: '#F26A0A', fontWeight: 'bold' }}>Close</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }}>
              {sampleList.map((prod) => (
                <TouchableOpacity
                  key={prod.barcode}
                  style={styles.sampleItem}
                  onPress={() => {
                    setShowSamplesModal(false);
                    onScanSuccess(prod.barcode);
                  }}
                >
                  <Image source={{ uri: prod.imageUrl }} style={styles.sampleImg} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sampleBrand}>{prod.brand}</Text>
                    <Text style={styles.sampleName}>{prod.productName}</Text>
                    <Text style={styles.sampleBarcode}>{prod.barcode}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1C1C1C',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  iconActive: {
    backgroundColor: '#F26A0A',
    borderColor: '#F26A0A',
  },
  iconText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  topTitle: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cameraWrapper: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  frameContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameBox: {
    width: 270,
    height: 190,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#F26A0A',
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 10 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 10 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 10 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 10 },
  laser: {
    height: 2,
    backgroundColor: '#F26A0A',
    shadowColor: '#F26A0A',
    shadowRadius: 8,
    shadowOpacity: 1,
  },
  hintBadge: {
    marginTop: 20,
    backgroundColor: 'rgba(28, 28, 28, 0.9)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  hintText: {
    color: '#DDD',
    fontSize: 12,
    fontWeight: '600',
  },
  permissionBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  permTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  permDesc: {
    color: '#999',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 20,
  },
  permBtn: {
    backgroundColor: '#F26A0A',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
  permBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  bottomBar: {
    padding: 16,
    backgroundColor: '#0A0A0A',
    borderTopWidth: 1,
    borderColor: '#1C1C1C',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#1C1C1C',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: '#FFF',
    fontSize: 13,
    borderWidth: 1,
    borderColor: '#333',
  },
  goBtn: {
    backgroundColor: '#F26A0A',
    borderRadius: 12,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  goBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
  toolRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  toolBtn: {
    backgroundColor: '#1C1C1C',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  toolBtnText: {
    color: '#F26A0A',
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#181818',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sampleItem: {
    flexDirection: 'row',
    backgroundColor: '#202020',
    borderRadius: 14,
    padding: 10,
    marginBottom: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2D2D2D',
  },
  sampleImg: {
    width: 48,
    height: 48,
    borderRadius: 10,
    marginRight: 12,
    backgroundColor: '#000',
  },
  sampleBrand: {
    color: '#F26A0A',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  sampleName: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  sampleBarcode: {
    color: '#777',
    fontSize: 10,
    fontFamily: 'monospace',
    marginTop: 2,
  },
});
