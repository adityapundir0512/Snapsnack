import React, { useState } from 'react';
import { UserProfile, Gender, DietaryPreference } from '../types/user';
import { storageService } from '../services/storageService';
import { ArrowRight, ArrowLeft, Check, ShieldCheck, HeartPulse, Sparkles, AlertCircle } from 'lucide-react';

interface OnboardingScreenProps {
  onComplete: (profile: UserProfile) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const existingProfile = storageService.getUserProfile();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1: Basic
  const [name, setName] = useState(existingProfile?.name || 'Alex Morgan');
  const [age, setAge] = useState<number>(existingProfile?.age || 29);
  const [gender, setGender] = useState<Gender>(existingProfile?.gender || 'female');

  // Step 2: Health & Allergies
  const [conditions, setConditions] = useState<string[]>(existingProfile?.medicalConditions || []);
  const [customConditions, setCustomConditions] = useState(existingProfile?.customConditions || '');
  const [allergies, setAllergies] = useState<string[]>(existingProfile?.allergies || []);
  const [intolerances, setIntolerances] = useState<string[]>(existingProfile?.intolerances || []);

  // Step 3: Dietary & Consent
  const [dietaryPref, setDietaryPref] = useState<DietaryPreference>(existingProfile?.dietaryPreference || 'No specific preference');
  const [consentGranted, setConsentGranted] = useState(false);

  const conditionOptions = [
    'Diabetes',
    'Hypertension',
    'High cholesterol',
    'Kidney-related conditions',
    'Celiac disease',
    'Lactose intolerance',
    'Other',
    'None',
  ];

  const allergyOptions = [
    'Peanuts',
    'Tree nuts',
    'Milk',
    'Eggs',
    'Soy',
    'Wheat',
    'Fish',
    'Shellfish',
    'Sesame',
  ];

  const intoleranceOptions = [
    'Lactose',
    'Gluten',
    'Fructose',
    'Histamine',
    'Sulfite',
  ];

  const dietaryOptions: DietaryPreference[] = [
    'Vegetarian',
    'Vegan',
    'Eggetarian',
    'Non-vegetarian',
    'No specific preference',
  ];

  const toggleCondition = (cond: string) => {
    if (cond === 'None') {
      setConditions(['None']);
      return;
    }
    const filtered = conditions.filter(c => c !== 'None');
    if (filtered.includes(cond)) {
      setConditions(filtered.filter(c => c !== cond));
    } else {
      setConditions([...filtered, cond]);
    }
  };

  const toggleAllergy = (allergy: string) => {
    if (allergies.includes(allergy)) {
      setAllergies(allergies.filter(a => a !== allergy));
    } else {
      setAllergies([...allergies, allergy]);
    }
  };

  const toggleIntolerance = (item: string) => {
    if (intolerances.includes(item)) {
      setIntolerances(intolerances.filter(i => i !== item));
    } else {
      setIntolerances([...intolerances, item]);
    }
  };

  const handleFinish = () => {
    const profile: UserProfile = {
      id: existingProfile?.id || `usr_${Date.now()}`,
      name: name.trim() || 'Alex',
      email: existingProfile?.email || 'user@example.com',
      age: Number(age) || 28,
      gender,
      medicalConditions: conditions,
      customConditions: customConditions.trim(),
      allergies,
      intolerances,
      dietaryPreference: dietaryPref,
      consentStatus: consentGranted,
      profileVersion: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storageService.saveUserProfile(profile);
    onComplete(profile);
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-6 bg-[#101010] text-[#F5F5F5] font-poppins relative">
      {/* Top Progress Bar */}
      <div className="pt-4 pb-2">
        <div className="flex items-center justify-between text-xs text-[#929292] mb-2 font-medium">
          <span>Step {step} of 3</span>
          <span className="text-[#F26A0A]">
            {step === 1 ? 'Profile Basics' : step === 2 ? 'Health & Allergies' : 'Diet & Consent'}
          </span>
        </div>
        <div className="w-full h-1.5 bg-[#202020] rounded-full overflow-hidden flex">
          <div
            className="h-full bg-[#F26A0A] rounded-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {/* Screen Body */}
      <div className="flex-1 overflow-y-auto py-4 space-y-5">
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#F5F5F5]">
                Tell Us About Yourself
              </h2>
              <p className="text-xs text-[#929292] mt-1 leading-relaxed">
                Your age and biological factors help calibrate nutritional thresholds for your daily food score.
              </p>
            </div>

            <div className="bg-[#171717] rounded-[22px] border border-[#2A2A2A] p-4 space-y-3.5 text-xs">
              <div>
                <label className="block text-[#CCCCCC] font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full bg-[#202020] border border-[#333] rounded-xl px-3.5 py-2.5 text-[#F5F5F5] placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#CCCCCC] font-medium mb-1">Age</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full bg-[#202020] border border-[#333] rounded-xl px-3.5 py-2.5 text-[#F5F5F5] placeholder-[#666] focus:border-[#F26A0A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#CCCCCC] font-medium mb-2">Gender</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['female', 'male', 'other', 'prefer_not_to_say'] as Gender[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-2 px-3 rounded-xl border text-xs capitalize transition-all ${
                        gender === g
                          ? 'bg-[#F26A0A] border-[#F26A0A] text-white font-medium shadow-orange-glow-sm'
                          : 'bg-[#202020] border-[#333] text-[#B5B5B5] hover:text-white'
                      }`}
                    >
                      {g.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-[#F26A0A] font-semibold mb-0.5">
                <HeartPulse className="w-4 h-4" />
                <span>HEALTH SENSITIVITY</span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-[#F5F5F5]">
                Medical Conditions & Allergies
              </h2>
              <p className="text-xs text-[#929292] mt-1 leading-relaxed">
                Foods are analyzed specifically against your recorded conditions. Select all that apply.
              </p>
            </div>

            {/* Conditions Chips */}
            <div className="bg-[#171717] rounded-[22px] border border-[#2A2A2A] p-4 text-xs">
              <span className="block font-semibold text-[#E5E5E5] mb-2">Medical Conditions</span>
              <div className="flex flex-wrap gap-2">
                {conditionOptions.map((cond) => {
                  const isSelected = conditions.includes(cond);
                  return (
                    <button
                      key={cond}
                      type="button"
                      onClick={() => toggleCondition(cond)}
                      className={`px-3 py-1.5 rounded-full border text-xs transition-all ${
                        isSelected
                          ? 'bg-[#F26A0A] border-[#F26A0A] text-white font-semibold shadow-orange-glow-sm'
                          : 'bg-[#202020] border-[#333] text-[#A3A3A3] hover:text-white'
                      }`}
                    >
                      {cond}
                    </button>
                  );
                })}
              </div>

              {conditions.includes('Other') && (
                <div className="mt-3 pt-3 border-t border-[#262626]">
                  <label className="block text-[#929292] mb-1 text-[11px]">Enter Other Condition Details:</label>
                  <input
                    type="text"
                    placeholder="e.g. Acid reflux, gout..."
                    value={customConditions}
                    onChange={(e) => setCustomConditions(e.target.value)}
                    className="w-full bg-[#202020] border border-[#333] rounded-xl px-3 py-2 text-white text-xs focus:border-[#F26A0A] focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Allergies Chips */}
            <div className="bg-[#171717] rounded-[22px] border border-[#2A2A2A] p-4 text-xs">
              <span className="block font-semibold text-[#E5E5E5] mb-2">Known Food Allergies</span>
              <div className="flex flex-wrap gap-2">
                {allergyOptions.map((all) => {
                  const isSelected = allergies.includes(all);
                  return (
                    <button
                      key={all}
                      type="button"
                      onClick={() => toggleAllergy(all)}
                      className={`px-3 py-1.5 rounded-full border text-xs transition-all ${
                        isSelected
                          ? 'bg-[#EF4444] border-[#EF4444] text-white font-semibold'
                          : 'bg-[#202020] border-[#333] text-[#A3A3A3] hover:text-white'
                      }`}
                    >
                      {all}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Food Intolerances */}
            <div className="bg-[#171717] rounded-[22px] border border-[#2A2A2A] p-4 text-xs">
              <span className="block font-semibold text-[#E5E5E5] mb-2">Food Intolerances</span>
              <div className="flex flex-wrap gap-2">
                {intoleranceOptions.map((item) => {
                  const isSelected = intolerances.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleIntolerance(item)}
                      className={`px-3 py-1.5 rounded-full border text-xs transition-all ${
                        isSelected
                          ? 'bg-[#F59E0B] border-[#F59E0B] text-black font-semibold'
                          : 'bg-[#202020] border-[#333] text-[#A3A3A3] hover:text-white'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#F5F5F5]">
                Dietary Preference & Consent
              </h2>
              <p className="text-xs text-[#929292] mt-1 leading-relaxed">
                Choose your eating pattern to filter incompatible ingredients.
              </p>
            </div>

            {/* Dietary Preference Cards */}
            <div className="space-y-2">
              {dietaryOptions.map((option) => {
                const isSelected = dietaryPref === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setDietaryPref(option)}
                    className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-[#221A14] border-[#F26A0A] text-white shadow-sm'
                        : 'bg-[#171717] border-[#2A2A2A] text-[#B5B5B5] hover:text-white'
                    }`}
                  >
                    <span className="text-xs font-semibold">{option}</span>
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-[#F26A0A] flex items-center justify-center text-white">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explicit Consent Box (Mandatory PRD Requirement) */}
            <div className="bg-[#1C1814] rounded-[22px] border border-[#F26A0A]/35 p-4 text-xs space-y-3">
              <div className="flex items-center gap-2 text-[#F26A0A] font-bold text-xs uppercase tracking-wide">
                <ShieldCheck className="w-4 h-4" />
                <span>Explicit Health Data Consent</span>
              </div>
              <p className="text-[11px] text-[#C4C4C4] leading-relaxed">
                Health information is sensitive personal data. SnapSnack uses your medical conditions solely to compute food suitability scores in your private session. You may update or delete your health profile at any time.
              </p>

              <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={consentGranted}
                  onChange={(e) => setConsentGranted(e.target.checked)}
                  className="mt-0.5 rounded border-[#555] bg-[#222] text-[#F26A0A] focus:ring-0 focus:ring-offset-0 w-4 h-4 accent-[#F26A0A]"
                />
                <span className="text-[11px] text-[#F5F5F5] font-medium leading-tight">
                  I give explicit consent to process my health and dietary conditions for personalized food scores.
                </span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Nav Buttons */}
      <div className="pt-4 border-t border-[#242424] flex items-center gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => (s - 1) as any)}
            className="w-12 h-12 rounded-btn bg-[#202020] border border-[#333] flex items-center justify-center text-[#929292] hover:text-white active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        {step < 3 ? (
          <button
            type="button"
            onClick={() => setStep((s) => (s + 1) as any)}
            className="flex-1 py-3.5 rounded-btn bg-[#F26A0A] text-white font-semibold text-xs tracking-wide shadow-orange-glow active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={!consentGranted}
            onClick={handleFinish}
            className="flex-1 py-3.5 rounded-btn bg-[#F26A0A] disabled:opacity-40 text-white font-semibold text-xs tracking-wide shadow-orange-glow active:scale-98 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Complete Setup & Enter App</span>
          </button>
        )}
      </div>
    </div>
  );
};
