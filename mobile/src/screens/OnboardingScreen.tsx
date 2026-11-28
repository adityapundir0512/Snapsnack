import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { UserProfile, Gender, DietaryPreference } from '../types/user';
import { storageService } from '../services/storageService';

interface OnboardingScreenProps {
  onComplete: (profile: UserProfile) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [name, setName] = useState('Alex Morgan');
  const [age, setAge] = useState('29');
  const [gender, setGender] = useState<Gender>('female');

  const [conditions, setConditions] = useState<string[]>(['Hypertension']);
  const [allergies, setAllergies] = useState<string[]>(['Peanuts']);
  const [dietaryPref, setDietaryPref] = useState<DietaryPreference>('Vegetarian');
  const [consentGranted, setConsentGranted] = useState(false);

  const conditionOptions = [
    'Diabetes',
    'Hypertension',
    'High cholesterol',
    'Kidney-related conditions',
    'Celiac disease',
    'Lactose intolerance',
    'None',
  ];

  const allergyOptions = ['Peanuts', 'Tree nuts', 'Milk', 'Eggs', 'Soy', 'Wheat'];
  const dietaryOptions: DietaryPreference[] = [
    'Vegetarian',
    'Vegan',
    'Eggetarian',
    'Non-vegetarian',
    'No specific preference',
  ];

  const toggleCondition = (c: string) => {
    if (c === 'None') {
      setConditions(['None']);
      return;
    }
    const filtered = conditions.filter(item => item !== 'None');
    if (filtered.includes(c)) {
      setConditions(filtered.filter(item => item !== c));
    } else {
      setConditions([...filtered, c]);
    }
  };

  const toggleAllergy = (a: string) => {
    if (allergies.includes(a)) {
      setAllergies(allergies.filter(item => item !== a));
    } else {
      setAllergies([...allergies, a]);
    }
  };

  const handleFinish = async () => {
    const profile: UserProfile = {
      id: `usr_${Date.now()}`,
      name: name.trim() || 'Alex',
      email: 'alex@example.com',
      age: Number(age) || 28,
      gender,
      medicalConditions: conditions,
      allergies,
      intolerances: conditions.includes('Lactose intolerance') ? ['lactose'] : [],
      dietaryPreference: dietaryPref,
      consentStatus: consentGranted,
      profileVersion: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await storageService.saveUserProfile(profile);
    onComplete(profile);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Progress Bar */}
        <View style={styles.progBar}>
          <View style={[styles.progFill, { width: `${(step / 3) * 100}%` }]} />
        </View>

        {step === 1 && (
          <View style={styles.stepBox}>
            <Text style={styles.title}>Basic Profile</Text>
            <Text style={styles.subtitle}>Help calibrate personalized nutritional needs.</Text>

            <View style={styles.card}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} />

              <Text style={[styles.label, { marginTop: 14 }]}>Age</Text>
              <TextInput
                style={styles.input}
                value={age}
                onChangeText={setAge}
                keyboardType="number-pad"
              />

              <Text style={[styles.label, { marginTop: 14 }]}>Gender</Text>
              <View style={styles.chipRow}>
                {(['female', 'male', 'other'] as Gender[]).map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.chip, gender === g && styles.chipActive]}
                    onPress={() => setGender(g)}
                  >
                    <Text style={[styles.chipText, gender === g && styles.chipTextActive]}>
                      {g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepBox}>
            <Text style={styles.title}>Health Conditions</Text>
            <Text style={styles.subtitle}>Foods are evaluated specifically against these.</Text>

            <View style={styles.card}>
              <Text style={styles.label}>Medical Conditions</Text>
              <View style={styles.chipRow}>
                {conditionOptions.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.chip, conditions.includes(c) && styles.chipActive]}
                    onPress={() => toggleCondition(c)}
                  >
                    <Text
                      style={[styles.chipText, conditions.includes(c) && styles.chipTextActive]}
                    >
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.label, { marginTop: 18 }]}>Food Allergies</Text>
              <View style={styles.chipRow}>
                {allergyOptions.map((a) => (
                  <TouchableOpacity
                    key={a}
                    style={[styles.chip, allergies.includes(a) && styles.chipAlert]}
                    onPress={() => toggleAllergy(a)}
                  >
                    <Text
                      style={[styles.chipText, allergies.includes(a) && styles.chipTextActive]}
                    >
                      {a}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepBox}>
            <Text style={styles.title}>Diet & Explicit Consent</Text>
            <Text style={styles.subtitle}>Select dietary pattern & sensitive data consent.</Text>

            <View style={styles.card}>
              <Text style={styles.label}>Dietary Pattern</Text>
              {dietaryOptions.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[styles.dietRow, dietaryPref === opt && styles.dietActive]}
                  onPress={() => setDietaryPref(opt)}
                >
                  <Text style={[styles.dietText, dietaryPref === opt && { color: '#FFF' }]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}

              <View style={styles.consentBox}>
                <TouchableOpacity
                  style={styles.checkRow}
                  onPress={() => setConsentGranted(!consentGranted)}
                >
                  <View style={[styles.checkbox, consentGranted && styles.checked]}>
                    {consentGranted && <Text style={{ color: '#FFF', fontSize: 10 }}>✓</Text>}
                  </View>
                  <Text style={styles.consentText}>
                    I grant explicit consent to process my sensitive health & dietary restrictions for personal food health scoring.
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        <View style={styles.btnRow}>
          {step > 1 && (
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep((s) => (s - 1) as any)}>
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
          )}

          {step < 3 ? (
            <TouchableOpacity style={styles.nextBtn} onPress={() => setStep((s) => (s + 1) as any)}>
              <Text style={styles.nextBtnText}>Continue</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.nextBtn, !consentGranted && { opacity: 0.5 }]}
              disabled={!consentGranted}
              onPress={handleFinish}
            >
              <Text style={styles.nextBtnText}>Complete & Enter</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101010',
  },
  scroll: {
    padding: 20,
    flexGrow: 1,
  },
  progBar: {
    height: 4,
    backgroundColor: '#202020',
    borderRadius: 2,
    marginBottom: 20,
  },
  progFill: {
    height: 4,
    backgroundColor: '#F26A0A',
    borderRadius: 2,
  },
  stepBox: {
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#171717',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  label: {
    color: '#CCC',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#202020',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    padding: 12,
    color: '#FFF',
    fontSize: 13,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#202020',
    borderWidth: 1,
    borderColor: '#333',
  },
  chipActive: {
    backgroundColor: '#F26A0A',
    borderColor: '#F26A0A',
  },
  chipAlert: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  chipText: {
    color: '#AAA',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: '#FFF',
  },
  dietRow: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#202020',
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 8,
  },
  dietActive: {
    borderColor: '#F26A0A',
    backgroundColor: '#2A1A10',
  },
  dietText: {
    color: '#AAA',
    fontSize: 12,
    fontWeight: '600',
  },
  consentBox: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderColor: '#282828',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#555',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: {
    backgroundColor: '#F26A0A',
    borderColor: '#F26A0A',
  },
  consentText: {
    color: '#BBB',
    fontSize: 11,
    flex: 1,
    lineHeight: 16,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 'auto',
  },
  backBtn: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#202020',
    borderWidth: 1,
    borderColor: '#333',
  },
  backBtnText: {
    color: '#888',
    fontWeight: 'bold',
    fontSize: 13,
  },
  nextBtn: {
    flex: 1,
    backgroundColor: '#F26A0A',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  nextBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
