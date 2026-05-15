import React, { createContext, useContext, useState, useCallback } from 'react';
import type {
  BloodValues, PersonalInfo, Symptoms, UltrasoundData, AnalysisResult,
} from '../utils/pcodPcosDetector';
import { runFullAnalysis, calculateBMI } from '../utils/pcodPcosDetector';
import { analysisStorage, notificationStorage } from '../utils/storage';

interface AppState {
  bloodValues: Partial<BloodValues>;
  personalInfo: Partial<PersonalInfo>;
  symptoms: Partial<Symptoms>;
  ultrasound: Partial<UltrasoundData>;
  result: AnalysisResult | null;
  hasAnalyzed: boolean;
  stressLevel: string;
  physicalActivity: string;
  activeTab: string;
}

interface AppContextType extends AppState {
  setBloodValues: (v: Partial<BloodValues>) => void;
  setPersonalInfo: (v: Partial<PersonalInfo>) => void;
  setSymptoms: (v: Partial<Symptoms>) => void;
  setUltrasound: (v: Partial<UltrasoundData>) => void;
  setStressLevel: (v: string) => void;
  setPhysicalActivity: (v: string) => void;
  setActiveTab: (v: string) => void;
  analyze: (userId?: string) => AnalysisResult;
  resetAll: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [bloodValues, setBloodValues] = useState<Partial<BloodValues>>({});
  const [personalInfo, setPersonalInfoState] = useState<Partial<PersonalInfo>>({});
  const [symptoms, setSymptoms] = useState<Partial<Symptoms>>({});
  const [ultrasound, setUltrasound] = useState<Partial<UltrasoundData>>({});
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [stressLevel, setStressLevel] = useState('medium');
  const [physicalActivity, setPhysicalActivity] = useState('light');
  const [activeTab, setActiveTab] = useState('/');

  const setPersonalInfo = useCallback((v: Partial<PersonalInfo>) => {
    const updated = { ...v };
    if (updated.weight && updated.height) {
      updated.bmi = Math.round(calculateBMI(updated.weight, updated.height) * 10) / 10;
    }
    setPersonalInfoState(updated);
  }, []);

  const analyze = useCallback((userId?: string) => {
    const res = runFullAnalysis(bloodValues, personalInfo, symptoms, ultrasound);
    setResult(res);
    setHasAnalyzed(true);

    const conditionLabel = res.condition_result?.condition ?? 'PCOD/PCOS';

    if (userId) {
      analysisStorage.save({
        userId,
        date: new Date().toISOString(),
        riskScore: res.risk_score,
        riskLevel: res.risk_level,
        diagnosis: res.diagnosis,
        phenotype: res.phenotype?.phenotype ?? 'Unknown',
        bloodValues: bloodValues as Record<string, number>,
        symptoms: symptoms as Record<string, boolean>,
        recommendations: res.recommendations as unknown as Record<string, string[]>,
      });

      notificationStorage.add(userId, {
        title: 'Analysis Complete 🤖',
        message: `Your ${conditionLabel} risk score is ${res.risk_score}% — ${res.risk_level}. Check your results now.`,
        type: res.risk_score >= 60 ? 'warning' : 'success',
      });
    }
    return res;
  }, [bloodValues, personalInfo, symptoms, ultrasound]);

  const resetAll = useCallback(() => {
    setBloodValues({});
    setPersonalInfoState({});
    setSymptoms({});
    setUltrasound({});
    setResult(null);
    setHasAnalyzed(false);
    setStressLevel('medium');
    setPhysicalActivity('light');
  }, []);

  return (
    <AppContext.Provider value={{
      bloodValues, personalInfo, symptoms, ultrasound,
      result, hasAnalyzed, stressLevel, physicalActivity, activeTab,
      setBloodValues, setPersonalInfo, setSymptoms, setUltrasound,
      setStressLevel, setPhysicalActivity, setActiveTab,
      analyze, resetAll,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
