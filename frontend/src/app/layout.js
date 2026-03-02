import './globals.css';

export const metadata = {
    title: 'VetVantage AI - Paws & Pulse',
    description: 'AI-powered multimodal veterinary triage and semantic adoption matcher.',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
