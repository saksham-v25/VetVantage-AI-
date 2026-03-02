import React, { useState } from 'react';
import styles from '../app/page.module.css';

export default function VetRagChat({ isOpen, onClose }) {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [response, setResponse] = useState(null);
    const [sources, setSources] = useState(null);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!query) {
            setError("Please ask a veterinary question.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setResponse(null);
        setSources(null);

        try {
            const res = await fetch('http://localhost:8000/api/vet/rag', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ query }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.detail || 'Failed to get an answer.');
            }

            const data = await res.json();
            setResponse(data.response);
            setSources(data.sources);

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
                <h2>📚 Veterinary Manual RAG</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Ask general health care questions. AI will retrieve directly from our verified Pinecone medical dataset to provide accurate advice.
                </p>

                <form onSubmit={handleSubmit} className={styles.triageForm}>
                    <div className={styles.inputGroup}>
                        <label>Your Question:</label>
                        <input
                            type="text"
                            placeholder="e.g. My dog ate a small piece of chocolate, what should I do?"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', background: 'var(--background)', color: 'var(--text-main)' }}
                        />
                    </div>

                    {error && <div className={styles.errorMessage}>{error}</div>}

                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Consulting Manual...' : 'Ask AI'}
                    </button>
                </form>

                {response && (
                    <div className={styles.resultContainer}>
                        <h3>Veterinary Context Answer:</h3>
                        <p style={{ whiteSpace: 'pre-line' }}>{response}</p>

                        {sources && sources.length > 0 && (
                            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed var(--border)' }}>
                                <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>Sources cited: </span>
                                {sources.join('; ')}
                            </div>
                        )}

                        <div className={styles.disclaimer}>
                            This is an AI-generated response synthesized from verified texts and is NOT a replacement for a licensed veterinarian physically examining your pet.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
