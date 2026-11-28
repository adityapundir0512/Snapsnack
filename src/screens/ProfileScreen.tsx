import React, { useState } from 'react';
import { UserProfile, Gender, DietaryPreference } from '../types/user';
import { storageService } from '../services/storageService';
import { authService } from '../services/authService';
import { 
  User, ShieldCheck, HeartPulse, Lock, FileText, Trash2, LogOut, 
  Edit3, Check, ChevronRight, AlertCircle, Info 
} from 'lucide-react';

interface ProfileScreenProps {
  user: UserProfile | null;
  onProfileUpdated: (updated: UserProfile) => void;
  onOpenPrivacy: (type: 'privacy' | 'terms') => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  onProfileUpdated,
  onOpenPrivacy,
  onLogout,
}) => {
  const [isEditing, setIsEditing] = useState(false);

  // Editable fields
  const [name, setName] = useState(user?.name || 'Alex Morgan');
  const [age, setAge] = useState(user?.age || 29);
  const [gender, setGender] = useState<Gender>(user?.gender || 'female');
  const [conditions, setConditions] = useState<string[]>(user?.medicalConditions || []);
  const [customConditions, setCustomConditions] = useState(user?.customConditions || '');
  const [allergies, setAllergies] = useState<string[]>(user?.allergies || []);
  const [intolerances, setIntolerances] = useState<string[]>(user?.intolerances || []);
  const [dietaryPref, setDietaryPref] = useState<DietaryPreference>(user?.dietaryPreference || 'No specific preference');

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

  const toggleAllergy = (a: string) => {
    if (allergies.includes(a)) {
      setAllergies(allergies.filter(item => item !== a));
    } else {
      setAllergies([...allergies, a]);
    }
  };

  const toggleIntolerance = (item: string) => {
    if (intolerances.includes(item)) {
      setIntolerances(intolerances.filter(i => i !== item));
    } else {
      setIntolerances([...intolerances, item]);
    }
  };

  const handleSaveProfile = () => {
    if (!user) return;
    const updated: UserProfile = {
      ...user,
      name: name.trim() || user.name,
      age: Number(age) || user.age,
      gender,
      medicalConditions: conditions,
      customConditions: customConditions.trim(),
      allergies,
      intolerances,
      dietaryPreference: dietaryPref,
      profileVersion: (user.profileVersion || 1) + 1,
      updatedAt: new Date().toISOString(),
    };

    storageService.saveUserProfile(updated);
    onProfileUpdated(updated);
    setIsEditing(false);
  };

  const handleDeleteHealthData = () => {
    if (confirm('Are you sure you want to delete all personal health conditions and scan history?')) {
      storageService.deleteHealthData();
      const updated = storageService.getUserProfile();
      if (updated) {
        onProfileUpdated(updated);
        setConditions([]);
        setCustomConditions('');
        setAllergies([]);
        setIntolerances([]);
      }
      alert('Your health data and scan history have been deleted.');
    }
  };

  const handleDeleteAccount = () => {
    if (confirm('Permanently delete your account and all associated food intelligence profiles?')) {
      storageService.deleteAccount();
      authService.signOut();
      onLogout();
    }
  };

  return (
    <div className="flex-1 flex flex-col font-poppins bg-[#101010] text-[#F5F5F5] pb-8">
      {/* Top Header */}
      <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-[#202020]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#F5F5F5]">
            Health Profile & Settings
          </h1>
          <p className="text-xs text-[#929292]">
            Version {user?.profileVersion || 1} • Encrypted On-Device
          </p>
        </div>

        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1C1C] border border-[#2E2E2E] text-xs font-semibold text-[#F26A0A] hover:bg-[#252525] active:scale-95 transition-all"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>
        ) : (
          <button
            onClick={handleSaveProfile}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F26A0A] text-white text-xs font-semibold shadow-orange-glow active:scale-95 transition-all"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>Save</span>
          </button>
        )}
      </div>

      <div className="px-5 space-y-4 pt-4 flex-1 overflow-y-auto">
        {/* User Card */}
        <div className="bg-[#171717] rounded-[24px] border border-[#2A2A2A] p-4 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#F26A0A] to-[#8F350B] text-white flex items-center justify-center font-bold text-lg shadow-orange-glow-sm shrink-0">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="space-y-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#202020] border border-[#333] rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#F26A0A]"
                  placeholder="Full Name"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-16 bg-[#202020] border border-[#333] rounded-lg px-2 py-1 text-xs text-white"
                  />
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender)}
                    className="flex-1 bg-[#202020] border border-[#333] rounded-lg px-2 py-1 text-xs text-white"
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-sm font-bold text-[#F5F5F5] truncate">
                  {user?.name || 'Alex Morgan'}
                </h2>
                <p className="text-xs text-[#888] truncate">{user?.email}</p>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-[#A3A3A3]">
                  <span>{user?.age} yrs old</span>
                  <span>•</span>
                  <span className="capitalize">{user?.gender?.replace(/_/g, ' ')}</span>
                  <span>•</span>
                  <span className="text-[#F26A0A] font-medium">{user?.dietaryPreference}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Medical Conditions Section */}
        <div className="bg-[#1C1C1C] rounded-[22px] border border-[#2E2E2E] p-4 text-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-[#F26A0A]" />
              <h3 className="font-bold text-[#F5F5F5] text-sm">Medical Conditions</h3>
            </div>
            <span className="text-[10px] text-[#888]">
              {conditions.filter(c => c !== 'None').length} active
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {isEditing ? (
              conditionOptions.map((cond) => {
                const isSelected = conditions.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => toggleCondition(cond)}
                    className={`px-3 py-1.5 rounded-full border text-xs transition-all ${
                      isSelected
                        ? 'bg-[#F26A0A] border-[#F26A0A] text-white font-semibold'
                        : 'bg-[#151515] border-[#333] text-[#A3A3A3]'
                    }`}
                  >
                    {cond}
                  </button>
                );
              })
            ) : conditions.length === 0 || conditions.includes('None') ? (
              <span className="text-xs text-[#888] italic">No specific medical conditions recorded.</span>
            ) : (
              conditions.map((cond) => (
                <span
                  key={cond}
                  className="px-2.5 py-1 rounded-full bg-[#281A12] border border-[#F26A0A]/40 text-[#FFA25B] font-medium text-xs"
                >
                  {cond}
                </span>
              ))
            )}
          </div>

          {isEditing && conditions.includes('Other') && (
            <input
              type="text"
              placeholder="Additional medical notes..."
              value={customConditions}
              onChange={(e) => setCustomConditions(e.target.value)}
              className="w-full bg-[#151515] border border-[#333] rounded-xl px-3 py-2 text-white text-xs mt-2"
            />
          )}
        </div>

        {/* Allergies & Intolerances */}
        <div className="bg-[#1C1C1C] rounded-[22px] border border-[#2E2E2E] p-4 text-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#F5F5F5] text-sm">Allergies & Intolerances</h3>
            <span className="text-[10px] text-[#888]">
              {allergies.length + intolerances.length} monitored
            </span>
          </div>

          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#888] block mb-1.5">
              Allergens:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {isEditing ? (
                allergyOptions.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleAllergy(a)}
                    className={`px-2.5 py-1 rounded-full border text-xs ${
                      allergies.includes(a)
                        ? 'bg-[#EF4444] border-[#EF4444] text-white font-semibold'
                        : 'bg-[#151515] border-[#333] text-[#999]'
                    }`}
                  >
                    {a}
                  </button>
                ))
              ) : allergies.length === 0 ? (
                <span className="text-xs text-[#888] italic">None recorded</span>
              ) : (
                allergies.map((a) => (
                  <span
                    key={a}
                    className="px-2.5 py-1 rounded-full bg-[#2A1515] border border-[#EF4444]/40 text-[#FCA5A5] text-xs font-medium"
                  >
                    {a}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-[#282828]">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#888] block mb-1.5">
              Intolerances:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {isEditing ? (
                intoleranceOptions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleIntolerance(item)}
                    className={`px-2.5 py-1 rounded-full border text-xs ${
                      intolerances.includes(item)
                        ? 'bg-[#F59E0B] border-[#F59E0B] text-black font-semibold'
                        : 'bg-[#151515] border-[#333] text-[#999]'
                    }`}
                  >
                    {item}
                  </button>
                ))
              ) : intolerances.length === 0 ? (
                <span className="text-xs text-[#888] italic">None recorded</span>
              ) : (
                intolerances.map((item) => (
                  <span
                    key={item}
                    className="px-2.5 py-1 rounded-full bg-[#2A2012] border border-[#F59E0B]/40 text-[#FDE68A] text-xs font-medium"
                  >
                    {item}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Dietary Preference */}
        <div className="bg-[#1C1C1C] rounded-[22px] border border-[#2E2E2E] p-4 text-xs space-y-2">
          <h3 className="font-bold text-[#F5F5F5] text-sm">Dietary Preference</h3>
          {isEditing ? (
            <div className="grid grid-cols-2 gap-2 pt-1">
              {dietaryOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDietaryPref(opt)}
                  className={`py-2 px-2.5 rounded-xl border text-xs text-left ${
                    dietaryPref === opt
                      ? 'bg-[#F26A0A] border-[#F26A0A] text-white font-medium'
                      : 'bg-[#151515] border-[#333] text-[#999]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#C5C5C5]">
              Currently configured to: <strong className="text-[#F26A0A]">{user?.dietaryPreference}</strong>
            </p>
          )}
        </div>

        {/* Privacy, Terms & Data Management Links */}
        <div className="bg-[#171717] rounded-[22px] border border-[#2A2A2A] divide-y divide-[#262626] text-xs">
          <button
            onClick={() => onOpenPrivacy('privacy')}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#202020] transition-colors"
          >
            <div className="flex items-center gap-2.5 text-[#CCCCCC]">
              <Lock className="w-4 h-4 text-[#F26A0A]" />
              <span>Privacy Policy & Consent</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#777]" />
          </button>

          <button
            onClick={() => onOpenPrivacy('terms')}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#202020] transition-colors"
          >
            <div className="flex items-center gap-2.5 text-[#CCCCCC]">
              <FileText className="w-4 h-4 text-[#F26A0A]" />
              <span>Terms & Medical Disclaimer</span>
            </div>
            <ChevronRight className="w-4 h-4 text-[#777]" />
          </button>

          <button
            onClick={handleDeleteHealthData}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#202020] text-[#F87171] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Trash2 className="w-4 h-4" />
              <span>Delete Health Data</span>
            </div>
            <span className="text-[10px] text-[#888]">Wipe conditions & logs</span>
          </button>

          <button
            onClick={handleDeleteAccount}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#202020] text-[#EF4444] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Trash2 className="w-4 h-4" />
              <span>Delete Account Permanently</span>
            </div>
          </button>

          <button
            onClick={onLogout}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-[#202020] text-[#929292] hover:text-white transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
