import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { 
  ArrowLeft, Flashlight, Camera, Image, Sparkles, AlertCircle, RefreshCw 
} from 'lucide-react';
import { SAMPLE_PRODUCTS } from '../../data/sampleProducts';

interface CameraScannerProps {
  onScanSuccess: (barcode: string) => void;
  onBack: () => void;
  onManualEntryClick: () => void;
}

export const CameraScanner: React.FC<CameraScannerProps> = ({
  onScanSuccess,
  onBack,
  onManualEntryClick,
}) => {
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [manualBarcode, setManualBarcode] = useState<string>('');
  const [showSamplesDrawer, setShowSamplesDrawer] = useState<boolean>(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let html5QrCode: Html5Qrcode;
    const scannerId = 'reader-container';

    const startScanner = async () => {
      try {
        setIsInitializing(true);
        setCameraError(null);

        // Formats config
        const formatsToSupport = [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.QR_CODE,
        ];

        html5QrCode = new Html5Qrcode(scannerId, {
          formatsToSupport,
          verbose: false,
        });
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 15,
            qrbox: { width: 260, height: 180 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            // Success
            handleBarcodeScanned(decodedText);
          },
          () => {
            // Scanning frame failure is normal while searching
          }
        );

        setIsInitializing(false);
      } catch (err: any) {
        console.warn('Camera initiation failed:', err);
        setCameraError(
          err?.message || 'Camera permission denied or camera device not found.'
        );
        setIsInitializing(false);
      }
    };

    startScanner();

    return () => {
      if (scannerRef.current) {
        try {
          if (scannerRef.current.isScanning) {
            scannerRef.current.stop().catch(() => {});
          }
          scannerRef.current.clear();
        } catch (_) {}
      }
    };
  }, []);

  const handleBarcodeScanned = (barcode: string) => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().catch(() => {});
    }
    onScanSuccess(barcode.trim());
  };

  const handleToggleTorch = async () => {
    try {
      if (scannerRef.current) {
        const capabilities: any = (scannerRef.current as any).getRunningTrackCapabilities?.() || {};
        if (capabilities && capabilities.torch) {
          await (scannerRef.current as any).applyVideoConstraints({
            advanced: [{ torch: !torchOn } as any],
          });
          setTorchOn(!torchOn);
        } else {
          setTorchOn(!torchOn);
        }
      }
    } catch (e) {
      setTorchOn(!torchOn);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !scannerRef.current) return;
    try {
      const decoded = await scannerRef.current.scanFile(file, true);
      handleBarcodeScanned(decoded);
    } catch (err) {
      alert('Could not detect barcode from image. Please ensure the barcode is clearly visible.');
    }
  };

  const sampleList = Object.values(SAMPLE_PRODUCTS);

  return (
    <div className="fixed inset-0 bg-[#0A0A0A] z-50 flex flex-col font-poppins">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 z-30 bg-gradient-to-b from-[#0A0A0A] to-transparent">
        <button
          onClick={onBack}
          aria-label="Back"
          className="w-10 h-10 rounded-full bg-[#1C1C1C]/80 backdrop-blur-md border border-[#333] flex items-center justify-center text-[#F5F5F5] hover:bg-[#252525] active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <span className="text-sm font-semibold tracking-wide text-[#F5F5F5]">
          Scan Barcode
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleTorch}
            aria-label="Toggle Flashlight"
            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all active:scale-95 ${
              torchOn
                ? 'bg-[#F26A0A] border-[#F26A0A] text-white shadow-orange-glow-sm'
                : 'bg-[#1C1C1C]/80 backdrop-blur-md border-[#333] text-[#F5F5F5] hover:bg-[#252525]'
            }`}
          >
            <Flashlight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Scanner Viewport Area */}
      <div className="flex-1 relative flex flex-col items-center justify-center overflow-hidden">
        {/* Real HTML5 QR/Barcode Video Stream */}
        <div 
          id="reader-container" 
          className="absolute inset-0 w-full h-full object-cover [&_video]:w-full [&_video]:h-full [&_video]:object-cover" 
        />

        {/* Dark Dim Overlay around Scanning Box */}
        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
          {/* Top dim */}
          <div className="w-full flex-1 bg-black/60 backdrop-blur-[2px]" />

          {/* Middle scan frame row */}
          <div className="w-full flex items-center justify-center h-[220px]">
            <div className="flex-1 bg-black/60 backdrop-blur-[2px] h-full" />
            
            {/* CENTRAL RECTANGULAR SCANNING FRAME */}
            <div className="w-[280px] h-[220px] relative shrink-0">
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-3 border-l-3 border-[#F26A0A] rounded-tl-xl" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-3 border-r-3 border-[#F26A0A] rounded-tr-xl" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-3 border-l-3 border-[#F26A0A] rounded-bl-xl" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-3 border-r-3 border-[#F26A0A] rounded-br-xl" />

              {/* Laser animation */}
              <div className="scanner-laser" />

              {/* Center crosshair guide */}
              <div className="absolute inset-0 flex items-center justify-center opacity-30">
                <div className="w-6 h-[1px] bg-white" />
                <div className="h-6 w-[1px] bg-white absolute" />
              </div>
            </div>

            <div className="flex-1 bg-black/60 backdrop-blur-[2px] h-full" />
          </div>

          {/* Bottom dim */}
          <div className="w-full flex-1 bg-black/60 backdrop-blur-[2px]" />
        </div>

        {/* Camera Permission / Error Fallback Notice */}
        {cameraError && (
          <div className="absolute inset-0 bg-[#121212] z-20 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/30 flex items-center justify-center text-[#EF4444] mb-4">
              <Camera className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-[#F5F5F5]">Camera Not Accessible</h3>
            <p className="text-xs text-[#929292] max-w-xs mt-1.5 leading-relaxed">
              Camera access is unavailable on this device or permission was denied. You can scan an image file or test with real packaged food samples!
            </p>

            <div className="flex flex-col gap-2.5 w-full max-w-xs mt-6">
              <button
                onClick={() => setShowSamplesDrawer(true)}
                className="w-full py-3 px-4 rounded-btn bg-[#F26A0A] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-orange-glow active:scale-98 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Try One-Click Sample Barcodes
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-btn bg-[#202020] border border-[#333] text-[#F5F5F5] font-medium text-xs flex items-center justify-center gap-2 hover:bg-[#282828] active:scale-98 transition-all"
              >
                <Image className="w-4 h-4 text-[#F26A0A]" />
                Upload Barcode Image
              </button>

              <button
                onClick={onManualEntryClick}
                className="w-full py-2.5 px-4 rounded-btn bg-transparent border border-[#333] text-[#929292] hover:text-white font-medium text-xs transition-colors"
              >
                Enter Details Manually
              </button>
            </div>
          </div>
        )}

        {/* Instruction badge */}
        {!cameraError && (
          <div className="absolute bottom-36 z-20 px-4 py-2 rounded-full bg-[#1C1C1C]/90 backdrop-blur-md border border-[#333] text-xs font-medium text-[#E5E5E5] flex items-center gap-2 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#F26A0A] animate-ping" />
            <span>Position the barcode inside the frame</span>
          </div>
        )}
      </div>

      {/* Hidden File Input for Image Scanning */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Bottom Action Controls */}
      <div className="px-5 pb-6 pt-3 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A] to-transparent z-30 space-y-3">
        {/* Quick Barcode Simulator / Manual input bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Or enter barcode number..."
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && manualBarcode.trim()) {
                  handleBarcodeScanned(manualBarcode.trim());
                }
              }}
              className="w-full bg-[#1C1C1C] border border-[#333] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#777] focus:outline-none focus:border-[#F26A0A]"
            />
          </div>

          <button
            onClick={() => {
              if (manualBarcode.trim()) {
                handleBarcodeScanned(manualBarcode.trim());
              }
            }}
            disabled={!manualBarcode.trim()}
            className="px-4 py-2.5 rounded-xl bg-[#F26A0A] disabled:opacity-40 text-white font-semibold text-xs active:scale-95 transition-all"
          >
            Go
          </button>
        </div>

        {/* Secondary options toolbar */}
        <div className="flex items-center justify-between text-xs text-[#929292] pt-1">
          <button
            onClick={() => setShowSamplesDrawer(!showSamplesDrawer)}
            className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-[#1C1C1C] border border-[#2E2E2E] text-[#F26A0A] hover:text-white font-medium transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Sample Products ({sampleList.length})</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-[#1C1C1C] border border-[#2E2E2E] hover:text-[#F5F5F5] transition-colors"
          >
            <Image className="w-3.5 h-3.5" />
            <span>Upload Photo</span>
          </button>

          <button
            onClick={onManualEntryClick}
            className="hover:text-white underline underline-offset-4 transition-colors"
          >
            Manual Entry
          </button>
        </div>
      </div>

      {/* Slide-up Sample Barcodes Drawer */}
      {showSamplesDrawer && (
        <div className="absolute inset-x-0 bottom-0 top-20 bg-[#141414] rounded-t-[32px] border-t border-[#333] z-40 p-5 flex flex-col animate-in slide-in-from-bottom duration-300">
          <div className="w-10 h-1 bg-[#333] rounded-full mx-auto mb-4" />

          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-bold text-[#F5F5F5]">Real Packaged Food Samples</h3>
              <p className="text-xs text-[#929292]">Tap any item to simulate instant scan</p>
            </div>
            <button
              onClick={() => setShowSamplesDrawer(false)}
              className="text-xs text-[#929292] hover:text-white px-2 py-1"
            >
              Close
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {sampleList.map((prod) => (
              <button
                key={prod.barcode}
                onClick={() => {
                  setShowSamplesDrawer(false);
                  handleBarcodeScanned(prod.barcode);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#1C1C1C] border border-[#2E2E2E] hover:border-[#F26A0A] text-left transition-all active:scale-98 group"
              >
                <img
                  src={prod.imageUrl}
                  alt={prod.productName}
                  className="w-12 h-12 object-cover rounded-xl bg-black border border-[#333] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#F26A0A] uppercase tracking-wider">
                      {prod.brand}
                    </span>
                    <span className="text-[10px] font-mono text-[#888]">
                      {prod.barcode}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-[#F5F5F5] truncate mt-0.5">
                    {prod.productName}
                  </h4>
                  <p className="text-[11px] text-[#929292] truncate">
                    {prod.category}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
