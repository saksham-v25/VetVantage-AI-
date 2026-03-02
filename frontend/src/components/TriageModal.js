"use client";
import React, { useState, useRef } from 'react';
import styles from '../app/page.module.css';

export default function TriageModal({ isOpen, onClose }) {
    const [image, setImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const fileInputRef = useRef(null);

    if (!isOpen) return null;

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!image) {
            setError("Please select an image of the symptoms.");
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const formData = new FormData();
            formData.append('image', image);
            if (description) {
                formData.append('symptoms_description', description);
            }

            const response = await fetch('http://127.0.0.1:8000/api/triage', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                throw new Error(`Error: ${response.statusText}`);
            }

            const data = await response.json();
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityColor = (score) => {
        if (!score) return '#333';
        const s = score.toLowerCase();
        if (s.includes('green')) return '#10B981';
        if (s.includes('yellow')) return '#F59E0B';
        if (s.includes('red')) return '#EF4444';
        return '#333';
    };

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <button className={styles.closeButton} onClick={onClose}>×</button>
                <h2>🩺 AI Health Triage</h2>
                <p>Upload a photo of your pet's symptoms for an instant Gemini Vision analysis.</p>

                <form onSubmit={handleSubmit} className={styles.triageForm}>
                    <div className={styles.inputGroup}>
                        <label>Image of Symptoms</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            ref={fileInputRef}
                        />
                        {previewUrl && (
                            <img src={previewUrl} alt="Preview" className={styles.imagePreview} />
                        )}
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Describe the Symptoms (Optional)</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="e.g., He has been scratching his ear for two days."
                            rows={3}
                        />
                    </div>

                    {error && <div className={styles.errorMessage}>{error}</div>}

                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading || !image}
                    >
                        {loading ? 'Analyzing...' : 'Analyze Symptoms'}
                    </button>
                </form>

                {result && (
                    <div className={styles.resultContainer}>
                        <h3 style={{ color: getSeverityColor(result.severity_score) }}>
                            Severity Score: {result.severity_score}
                        </h3>
                        <p><strong>Analysis:</strong> {result.analysis}</p>
                        <div className={styles.disclaimer}>
                            {result.disclaimer}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
