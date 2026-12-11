import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useUIStore } from '../../store/useUIStore';

export function AboutPregameOverlay({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div className="about-overlay-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-modal="true" aria-labelledby="about-title">
      <div className="about-overlay-panel" role="document">
        <button type="button" className="about-close-btn" onClick={onClose} aria-label="Close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        </button>
        <h2 id="about-title" className="about-title">ABOUT PREGAME</h2>
        <div className="about-content">
          <p>PREGAME is India's biggest party competition — a high-stakes, multi-round audition experience where personality, creativity, and chaos collide.</p>
          <p>Win ₹10,00,000 and the ultimate villa party experience.</p>
          <h3>THE FORMAT</h3>
          <ul>
            <li><strong>Round 1:</strong> 100 Dares — Pick any 10, film them, go feral.</li>
            <li><strong>Round 2:</strong> Chaos Audition — Face the PREGAME crew IRL. Wild challenges, zero prep.</li>
            <li><strong>Round 3:</strong> The Finale — Villa party. Games. Music. Mayhem. One winner.</li>
          </ul>
          <h3>RULES</h3>
          <ul>
            <li>Must be 18+ and resident of India.</li>
            <li>No illegal, dangerous, or harmful acts.</li>
            <li>All videos must be original and filmed by you.</li>
            <li>Selection committee decisions are final.</li>
          </ul>
        </div>
      </div>
    </div>,
    document.body
  );
}