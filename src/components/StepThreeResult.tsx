'use client';

import { useEffect, useState } from 'react';
import { FormData } from './PlannerFlow';
import styles from './StepThreeResult.module.css';

interface StepThreeResultProps {
  formData: FormData;
  preferences: string[];
  itinerary: any;
  setItinerary: (data: any) => void;
}

export default function StepThreeResult({ formData, preferences, itinerary, setItinerary }: StepThreeResultProps) {
  const [loading, setLoading] = useState(!itinerary);
  const [error, setError] = useState('');

  const generateItinerary = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, preferences })
      });
      
      if (!res.ok) throw new Error('Failed to generate itinerary');
      
      const data = await res.json();
      setItinerary(data.itinerary);
    } catch (err: any) {
      setError(err.message || 'An error occurred while generating the itinerary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (itinerary) return;
    generateItinerary();
  }, []); // Only run once on mount if no itinerary

  if (loading) {
    return (
      <div className={`${styles.resultContainer} ${styles.loadingState}`}>
        <div className={styles.spinner}></div>
        <h3 className="heading">Curating your food adventure...</h3>
        <p className="text-muted">Analyzing local spots and matching your vibe.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${styles.resultContainer} ${styles.errorState}`}>
        <h3 className="heading text-error">Oops!</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="btn btn-primary" style={{marginTop: '1rem'}}>
          Start Over
        </button>
      </div>
    );
  }

  return (
    <div className={`${styles.resultContainer} animate-fade-in`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 className="heading text-primary">Your Local Bites Itinerary</h2>
        <button onClick={generateItinerary} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
          🔄 Regenerate
        </button>
      </div>
      <p className="text-muted" style={{marginBottom: '2rem'}}>{itinerary?.uniqueness_summary || 'A curated food journey just for you.'}</p>

      <div className={styles.timeline}>
        {itinerary?.timeline?.map((item: any, idx: number) => (
          <div key={idx} className={styles.timelineItem}>
            <div className={styles.timelineDot}></div>
            <div className={styles.timelineContent}>
              <div className={styles.thumbnailContainer}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src="https://asset.kompas.com/crops/VPxorHFIMv3KegsLc8ekZlbPGTg=/0x0:1000x667/1200x1200/data/photo/2021/05/18/60a36dc5aa887.jpg" 
                  alt="Food thumbnail" 
                  className={styles.thumbnail} 
                />
              </div>
              <div className={styles.textContent}>
                <div className={styles.timeOfDay}>{item.time_of_day}</div>
                <h4 className={styles.placeName}>{item.place_name}</h4>
                <p className={styles.activity}>{item.activity}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
