import React from 'react';
import { X, ShieldCheck, Lock, AlertTriangle, FileText } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  type?: 'privacy' | 'terms';
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  isOpen,
  onClose,
  type = 'privacy',
}) => {
  if (!isOpen) return null;

  const isPrivacy = type === 'privacy';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 font-poppins">
      <div className="w-full max-w-md bg-[#171717] rounded-[28px] border border-[#2E2E2E] max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-[#282828]">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-[#F26A0A]/15 text-[#F26A0A]">
              {isPrivacy ? <Lock className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
            </div>
            <h3 className="text-base font-bold text-[#F5F5F5]">
              {isPrivacy ? 'Health Privacy & Security' : 'Terms & Medical Disclaimer'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#242424] flex items-center justify-center text-[#929292] hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs text-[#B5B5B5] leading-relaxed">
          {/* Official PRD Mandatory Disclaimer Banner */}
          <div className="p-3.5 rounded-2xl bg-[#231515] border border-[#EF4444]/30 text-[#F5C2C2] space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-xs text-[#EF4444] uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" />
              <span>Medical & Health Notice</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              This application provides general nutritional information and personalized food insights. Its scores are estimates based on available product information and your voluntarily provided profile. They are not medical advice, a diagnosis, or a guarantee that a product is safe for you. Consult a qualified healthcare professional for medical dietary guidance.
            </p>
          </div>

          {isPrivacy ? (
            <>
              <div>
                <h4 className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider mb-1 text-[#F26A0A]">
                  1. Sensitive Health Data Protection
                </h4>
                <p>
                  SnapSnack treats your dietary preferences, allergies, and health conditions as confidential sensitive personal data. We obtain explicit affirmative consent before processing health criteria.
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider mb-1 text-[#F26A0A]">
                  2. Local & Encrypted Storage
                </h4>
                <p>
                  Health profiles and personal scan logs are stored in your secure encrypted application storage. We do not sell, rent, or trade your personal health telemetry to third-party ad networks.
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider mb-1 text-[#F26A0A]">
                  3. Your Right to Delete
                </h4>
                <p>
                  You have full ownership of your data. You may wipe all health profile conditions, delete scan history, or permanently remove your account at any time directly in the Settings screen.
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <h4 className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider mb-1 text-[#F26A0A]">
                  1. Food Data Sourcing
                </h4>
                <p>
                  Packaged food nutritional values and ingredients are retrieved directly from the Open Food Facts global collaborative database or provided by manufacturer packaging. Formulations may vary across batches or regions.
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[#F5F5F5] uppercase tracking-wider mb-1 text-[#F26A0A]">
                  2. No Medical Warranties
                </h4>
                <p>
                  Under no circumstances does SnapSnack guarantee that any food item is 100% free of trace allergens or clinical risks. Individuals with severe life-threatening allergies or critical metabolic disorders must verify manufacturer labels directly.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="p-4 border-t border-[#282828] bg-[#141414]">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-btn bg-[#242424] hover:bg-[#2E2E2E] text-white font-semibold text-xs active:scale-98 transition-all"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
