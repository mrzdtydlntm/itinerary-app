"use client";

import { useState } from "react";
import { FormData } from "./PlannerFlow";
import styles from "./StepOneForm.module.css";

interface StepOneFormProps {
  initialData: FormData;
  onComplete: (data: FormData) => void;
}

export default function StepOneForm({ initialData, onComplete }: StepOneFormProps) {
  const [data, setData] = useState<FormData>(initialData);
  const [error, setError] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setLoadingLocation(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          const geoData = await res.json();
          const placeName =
            geoData.address.city ||
            geoData.address.town ||
            geoData.address.village ||
            geoData.address.suburb ||
            geoData.display_name;
          setData({ ...data, place: placeName, lat: latitude, lon: longitude });
        } catch (err) {
          setData({ ...data, place: `${latitude}, ${longitude}`, lat: latitude, lon: longitude });
        } finally {
          setLoadingLocation(false);
        }
      },
      (err) => {
        setError("Unable to retrieve your location.");
        setLoadingLocation(false);
      },
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.place || !data.time || !data.budget) {
      setError("Please fill out all fields.");
      return;
    }
    setError("");
    onComplete(data);
  };

  return (
    <form className={`${styles.formContainer} animate-fade-in`} onSubmit={handleSubmit}>
      <h2 className="heading text-primary">Where are we eating?</h2>
      <p className="text-muted">Tell us the basics of your culinary adventure.</p>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.formGroup}>
        <label htmlFor="place">Place (Neighborhood, City)</label>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <input
            type="text"
            id="place"
            className="input-field"
            placeholder="e.g. Shinjuku, Tokyo or Downtown SF"
            value={data.place}
            onChange={(e) => setData({ ...data, place: e.target.value, lat: undefined, lon: undefined })}
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleGetLocation}
            disabled={loadingLocation}
            style={{ whiteSpace: "nowrap" }}
          >
            {loadingLocation ? "Locating..." : "📍 GPS"}
          </button>
        </div>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="time">Time</label>
        <select
          id="time"
          className="input-field"
          value={data.time}
          onChange={(e) => setData({ ...data, time: e.target.value })}
        >
          <option value="" disabled>
            Select time
          </option>
          <option value="Breakfast">Breakfast</option>
          <option value="Lunch">Lunch</option>
          <option value="Dinner">Dinner</option>
          <option value="Late Night">Late Night</option>
          <option value="All Day">All Day Exploring</option>
        </select>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="budget">Budget per person</label>
        <select
          id="budget"
          className="input-field"
          value={data.budget}
          onChange={(e) => setData({ ...data, budget: e.target.value })}
        >
          <option value="" disabled>
            Select budget
          </option>
          <option value="Under Rp 50k">Under Rp 50k</option>
          <option value="Rp 50k - Rp 150k">Rp 50k - Rp 150k</option>
          <option value="Rp 150k - Rp 300k">Rp 150k - Rp 300k</option>
          <option value="Above Rp 300k">Above Rp 300k</option>
        </select>
      </div>

      <div className={styles.formAction}>
        <button type="submit" className="btn btn-primary">
          Next: Your Preferences
        </button>
      </div>
    </form>
  );
}
