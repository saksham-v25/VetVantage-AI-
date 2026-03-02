"use client";
import { useState } from 'react';
import styles from './page.module.css';
import TriageModal from '../components/TriageModal';
import AdoptionMatcher from '../components/AdoptionMatcher';
import VetRagChat from '../components/VetRagChat';

export default function Home() {
    const [isTriageModalOpen, setTriageModalOpen] = useState(false);
    const [isAdoptionModalOpen, setAdoptionModalOpen] = useState(false);
    const [isRagModalOpen, setRagModalOpen] = useState(false);

    return (
        <>
            <main className={styles.container}>
                <header className={styles.header}>
                    <h1 className={styles.title}>VetVantage AI</h1>
                    <p className={styles.subtitle}>The Paws & Pulse Platform</p>
                </header>

                <div className={styles.bentoGrid}>

                    {/* Multimodal Health Triage Card */}
                    <div className={`${styles.bentoItem} ${styles.triageCard}`}>
                        <h2 className={styles.cardHeader}>
                            <span role="img" aria-label="medical">🩺</span> AI Health Triage
                        </h2>
                        <p className={styles.cardDescription}>
                            Upload images of your pet's symptoms (skin, eyes, paws) for an instant AI triage analysis powered by Gemini 3 Vision. Receive a quick Severity Score before visiting the vet.
                        </p>
                        <button
                            className={styles.actionButtonSecondary}
                            onClick={() => setTriageModalOpen(true)}
                        >
                            Start Triage Analysis
                        </button>
                    </div>

                    {/* Semantic Adoption Matcher Card */}
                    <div className={`${styles.bentoItem} ${styles.adoptionCard}`}>
                        <h2 className={styles.cardHeader}>
                            <span role="img" aria-label="dog">🐕</span> Semantic Adoption
                        </h2>
                        <p className={styles.cardDescription}>
                            Find the perfect companion based on your unique lifestyle. Describe your daily routine, energy levels, and living situation in natural language, and we'll match you with a pet's personality profile.
                        </p>
                        <button
                            className={styles.actionButton}
                            onClick={() => setAdoptionModalOpen(true)}
                        >
                            Find My Match
                        </button>
                    </div>

                    {/* Veterinary RAG Advice Card */}
                    <div className={`${styles.bentoItem} ${styles.ragCard}`}>
                        <h2 className={styles.cardHeader}>
                            <span role="img" aria-label="book">📚</span> Vet Manual RAG
                        </h2>
                        <p className={styles.cardDescription}>
                            Get medical advice grounded in a verified dataset of veterinary manuals. Ask complex health questions safely.
                        </p>
                        <button
                            className={styles.actionButton}
                            onClick={() => setRagModalOpen(true)}
                        >
                            Ask a Question
                        </button>
                    </div>

                    {/* Stats / Info Card */}
                    <div className={`${styles.bentoItem} ${styles.statsCard}`}>
                        <div>
                            <h2 className={styles.cardHeader} style={{ justifyContent: 'center' }}>
                                <span role="img" aria-label="sparkles">✨</span> Groq &amp; Pinecone Powered
                            </h2>
                            <p className={styles.cardDescription}>
                                Delivering lightning-fast RAG and dynamic semantic search with verified context.
                            </p>
                        </div>
                    </div>

                </div>

                <TriageModal
                    isOpen={isTriageModalOpen}
                    onClose={() => setTriageModalOpen(false)}
                />

                <AdoptionMatcher
                    isOpen={isAdoptionModalOpen}
                    onClose={() => setAdoptionModalOpen(false)}
                />

                <VetRagChat
                    isOpen={isRagModalOpen}
                    onClose={() => setRagModalOpen(false)}
                />
            </main>
        </>
    );
}
