import React, { useMemo } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

/**
 * Contextual Follow-Up Suggestions
 * Automatically synthesizes 2-3 relevant questions or actions at the end of suitable AI responses.
 */
export default function AiFollowupChips({
  text = '',
  customFollowups = null,
  onSendFollowup = null
}) {
  const suggestions = useMemo(() => {
    if (Array.isArray(customFollowups) && customFollowups.length > 0) {
      return customFollowups.slice(0, 3);
    }

    if (!text || typeof text !== 'string') return [];

    const lower = text.toLowerCase();
    const list = [];

    // 1. Check if the text itself ends with explicit questions or options
    // e.g. "Would you like me to: 1. check stock ... 2. inspect lots"
    const questionMatches = text.match(/(?:would you like|next steps|options|you can also ask)[\s\S]*?(?:\n[-*•\d.]\s*([^\n]+)){2,3}/i);
    if (questionMatches) {
      const optionLines = text.split('\n').filter(l => /^[-*•\d.]\s+/.test(l.trim()));
      optionLines.slice(-3).forEach(l => {
        const cleaned = l.replace(/^[-*•\d.]\s+/, '').replace(/[*_#]/g, '').trim();
        if (cleaned.length >= 8 && cleaned.length <= 80 && !list.includes(cleaned)) {
          list.push({ text: cleaned, icon: '💡' });
        }
      });
      if (list.length >= 2) return list.slice(0, 3);
    }

    // 2. Production & Cutting floor context
    if (lower.includes('cutting') || lower.includes('lot') || lower.includes('job order') || lower.includes('wip')) {
      list.push({ text: 'WIP production status of current lots', icon: '✂️' });
      list.push({ text: 'Filter lots pending barcode sticker printing', icon: '🏷️' });
      list.push({ text: 'Overall cutting floor daily efficiency summary', icon: '📊' });
      return list;
    }

    // 3. Accessory & Inventory context
    if (lower.includes('accessory') || lower.includes('trim') || lower.includes('zipper') || lower.includes('stock') || lower.includes('godown')) {
      list.push({ text: 'Accessory storage overview and operational solutions', icon: '🧰' });
      list.push({ text: 'Check warehouse godown rack locations', icon: '📦' });
      list.push({ text: 'Show recent accessory issue logs report', icon: '📋' });
      return list;
    }

    // 4. Code & Technical context
    if (text.includes('```') || lower.includes('function') || lower.includes('select') || lower.includes('api')) {
      list.push({ text: 'Explain this logic step-by-step', icon: '🧠' });
      list.push({ text: 'Show edge cases and performance optimization', icon: '⚡' });
      list.push({ text: 'Provide unit test examples for this code', icon: '🧪' });
      return list;
    }

    // 5. Task & Daily Management context
    if (lower.includes('task') || lower.includes('schedule') || lower.includes('deadline') || lower.includes('meeting')) {
      list.push({ text: 'Help me organize my day: high priority tasks and upcoming deadlines', icon: '📅' });
      list.push({ text: 'Draft professional leadership progress update', icon: '✍️' });
      list.push({ text: 'Identify overdue tasks needing supervisor attention', icon: '⚠️' });
      return list;
    }

    // 6. General / Fallback suggestions
    list.push({ text: 'Can you break this down with practical examples?', icon: '💡' });
    list.push({ text: 'Summarize key takeaways in 3 concise bullet points', icon: '📝' });

    return list;
  }, [text, customFollowups]);

  if (!suggestions.length || !onSendFollowup) return null;

  return (
    <div className="ai-followup-container">
      <div className="ai-followup-header">
        <Sparkles style={{ width: '13px', height: '13px', color: '#6366f1' }} />
        <span>Suggested Follow-ups:</span>
      </div>

      <div className="ai-followup-chips-row">
        {suggestions.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSendFollowup(typeof item === 'string' ? item : item.text)}
            className="ai-followup-chip"
            title={`Ask: "${typeof item === 'string' ? item : item.text}"`}
          >
            <span className="ai-followup-chip-icon">{typeof item === 'object' && item.icon ? item.icon : '💬'}</span>
            <span className="ai-followup-chip-text">{typeof item === 'string' ? item : item.text}</span>
            <ArrowRight style={{ width: '11px', height: '11px', opacity: 0.6, flexShrink: 0 }} />
          </button>
        ))}
      </div>
    </div>
  );
}

