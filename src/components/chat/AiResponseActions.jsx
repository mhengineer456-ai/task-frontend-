import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Volume2,
  VolumeX,
  Share2
} from 'lucide-react';

/**
 * Interactive Message Action Controls
 * Provides: Copy, Like, Dislike, Regenerate, Read Aloud, and Share
 * Cleanly rendered below completed AI messages.
 */
export default function AiResponseActions({
  text = '',
  messageId = null,
  onRegenerate = null
}) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [rating, setRating] = useState(null); // 'like' | 'dislike' | null
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Clean raw markdown syntax for clipboard & TTS reading
  const cleanText = React.useMemo(() => {
    if (!text || typeof text !== 'string') return '';
    return text
      .replace(/`?railway\.issue_logs`?/gi, 'Accessory Issue Logs')
      .replace(/`?railway\.materials`?/gi, 'Accessory Inventory Records')
      .replace(/\brailway\b/gi, 'Factory Suite Pro')
      .replace(/```[\s\S]*?```/g, '') // remove large raw code blocks from speech
      .replace(/[*_#`~>|]/g, '')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }, [text]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis && isSpeaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSpeaking]);

  const handleCopy = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLike = () => {
    setRating(prev => (prev === 'like' ? null : 'like'));
  };

  const handleDislike = () => {
    setRating(prev => (prev === 'dislike' ? null : 'dislike'));
  };

  const handleRegenerate = () => {
    if (typeof onRegenerate === 'function') {
      onRegenerate();
    }
  };

  const handleReadAloud = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      alert('Text-to-speech is not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any pending speech
    const utterance = new SpeechSynthesisUtterance(cleanText || text);
    utterance.rate = 1.0;
    utterance.pitch = 1.02;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Kyara AI Response',
          text: text
        });
        return;
      } catch {
        // Fallback to clipboard if user dismissed or cancelled share dialog
      }
    }

    // Fallback: copy to clipboard
    navigator.clipboard.writeText(text);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  return (
    <div className="ai-actions-bar">
      {/* 1. Copy Button */}
      <button
        type="button"
        onClick={handleCopy}
        className={`ai-action-btn ${copied ? 'active-success' : ''}`}
        title="Copy response"
        aria-label="Copy response"
      >
        {copied ? (
          <>
            <Check style={{ width: '13px', height: '13px', color: '#10b981' }} />
            <span className="ai-action-label" style={{ color: '#10b981' }}>Copied</span>
          </>
        ) : (
          <>
            <Copy style={{ width: '13px', height: '13px' }} />
            <span className="ai-action-label">Copy</span>
          </>
        )}
      </button>

      {/* 2. Like Button */}
      <button
        type="button"
        onClick={handleLike}
        className={`ai-action-btn ${rating === 'like' ? 'active-like' : ''}`}
        title="Good response"
        aria-label="Good response"
      >
        <ThumbsUp
          style={{
            width: '13px',
            height: '13px',
            color: rating === 'like' ? '#10b981' : 'currentColor',
            fill: rating === 'like' ? '#10b981' : 'none'
          }}
        />
      </button>

      {/* 3. Dislike Button */}
      <button
        type="button"
        onClick={handleDislike}
        className={`ai-action-btn ${rating === 'dislike' ? 'active-dislike' : ''}`}
        title="Poor response"
        aria-label="Poor response"
      >
        <ThumbsDown
          style={{
            width: '13px',
            height: '13px',
            color: rating === 'dislike' ? '#ef4444' : 'currentColor',
            fill: rating === 'dislike' ? '#ef4444' : 'none'
          }}
        />
      </button>

      {/* 4. Regenerate Button */}
      {onRegenerate && (
        <button
          type="button"
          onClick={handleRegenerate}
          className="ai-action-btn"
          title="Regenerate response"
          aria-label="Regenerate response"
        >
          <RotateCcw style={{ width: '13px', height: '13px' }} />
          <span className="ai-action-label">Regenerate</span>
        </button>
      )}

      {/* 5. Read Aloud (TTS) */}
      <button
        type="button"
        onClick={handleReadAloud}
        className={`ai-action-btn ${isSpeaking ? 'active-speaking' : ''}`}
        title={isSpeaking ? 'Stop reading' : 'Read aloud'}
        aria-label={isSpeaking ? 'Stop reading' : 'Read aloud'}
      >
        {isSpeaking ? (
          <>
            <VolumeX style={{ width: '13px', height: '13px', color: '#0284c7' }} />
            <span className="ai-action-label" style={{ color: '#0284c7' }}>Speaking</span>
          </>
        ) : (
          <>
            <Volume2 style={{ width: '13px', height: '13px' }} />
            <span className="ai-action-label">Read</span>
          </>
        )}
      </button>

      {/* 6. Share Button */}
      <button
        type="button"
        onClick={handleShare}
        className={`ai-action-btn ${shared ? 'active-success' : ''}`}
        title="Share response"
        aria-label="Share response"
      >
        {shared ? (
          <>
            <Check style={{ width: '13px', height: '13px', color: '#10b981' }} />
            <span className="ai-action-label" style={{ color: '#10b981' }}>Shared</span>
          </>
        ) : (
          <>
            <Share2 style={{ width: '13px', height: '13px' }} />
            <span className="ai-action-label">Share</span>
          </>
        )}
      </button>
    </div>
  );
}

