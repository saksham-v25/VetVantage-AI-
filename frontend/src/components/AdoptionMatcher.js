import React, { useState } from 'react';
import styles from '../app/page.module.css';

export default function AdoptionMatcher({ isOpen, onClose }) {
    const [lifestyle, setLifestyle] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [matches, setMatches] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!lifestyle) {
            setError("Please describe your lifestyle.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setMatches(null);

        try {
            const response = await fetch('http://localhost:8000/api/adopt/match', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ lifestyle_description: lifestyle }),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.detail || 'Failed to match pets.');
            }

            const data = await response.json();
            setMatches(data.matches);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className={styles.modalOverlay}>
            <div className={styles.modalContent}>
                <button className={styles.closeButton} onClick={onClose}>
                    &times;
                </button>
                <h2>🐕 Semantic Adoption Matcher</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Describe your lifestyle, and AI will find the perfect pet personality match for you using Pinecone vector search!
                </p>

                <form onSubmit={handleSubmit} className={styles.triageForm}>
                    <div className={styles.inputGroup}>
                        <label>Your Lifestyle & Home Environment:</label>
                        <textarea
                            rows="4"
                            placeholder="e.g. I live in a small apartment and work from home, looking for a calm companion..."
                            value={lifestyle}
                            onChange={(e) => setLifestyle(e.target.value)}
                        />
                    </div>

                    {error && <div className={styles.errorMessage}>{error}</div>}

                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Searching...' : 'Find Matches'}
                    </button>
                </form>

                {matches && matches.length > 0 && (
                    <div className={styles.resultContainer}>
                        <h3>Top Matches:</h3>
                        <ul style={{ listStyleType: 'none', padding: 0 }}>
                            {matches.map((match, idx) => (
                                <li key={idx} style={{
                                    padding: '1.25rem',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: '1rem',
                                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                    color: 'white'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#10b981' }}>{match.pet_name} {match.species === 'Dog' ? '🐶' : '🐱'}</div>
                                        <div style={{ color: '#60a5fa', fontWeight: 'bold' }}>{match.match_score}% Match</div>
                                    </div>
                                    <div style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '0.95rem', fontWeight: '600', marginBottom: '0.75rem' }}>{match.breed}</div>
                                    <p style={{ color: 'white', lineHeight: '1.5', fontSize: '1rem' }}>{match.personality}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
