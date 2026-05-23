'use client';

import { useState } from 'react';
import styles from './PlannerFlow.module.css';
import StepOneForm from './StepOneForm';
import StepTwoChatbot from './StepTwoChatbot';
import StepThreeResult from './StepThreeResult';

export type FormData = {
  place: string;
  lat?: number;
  lon?: number;
  time: string;
  budget: string;
};

export default function PlannerFlow() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    place: '',
    time: '',
    budget: ''
  });
  const [preferences, setPreferences] = useState<string[]>([]);
  const [itinerary, setItinerary] = useState<any>(null);

  const handleNextStep = () => {
    setStep(s => s + 1);
  };

  const handleFormSubmit = (data: FormData) => {
    setFormData(data);
    handleNextStep();
  };

  const handleChatbotComplete = async (extractedPreferences: string[]) => {
    setPreferences(extractedPreferences);
    handleNextStep();
    // Step 3 will handle the generation logic
  };

  return (
    <div className={`glass-panel ${styles.flowContainer}`}>
      <div className={styles.progressContainer}>
        <div className={`${styles.stepIndicator} ${step >= 1 ? styles.active : ''}`}>1. Basics</div>
        <div className={styles.progressLine} />
        <div className={`${styles.stepIndicator} ${step >= 2 ? styles.active : ''}`}>2. Preferences</div>
        <div className={styles.progressLine} />
        <div className={`${styles.stepIndicator} ${step >= 3 ? styles.active : ''}`}>3. Itinerary</div>
      </div>

      <div className={styles.stepContent}>
        {step === 1 && <StepOneForm initialData={formData} onComplete={handleFormSubmit} />}
        {step === 2 && <StepTwoChatbot onComplete={handleChatbotComplete} />}
        {step === 3 && (
          <StepThreeResult
            formData={formData}
            preferences={preferences}
            itinerary={itinerary}
            setItinerary={setItinerary}
          />
        )}
      </div>
    </div>
  );
}
