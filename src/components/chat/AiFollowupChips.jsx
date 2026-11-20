import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';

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
      return customFollowups.slice(0, 8);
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
          list.push({ text: cleaned });
        }
      });
      if (list.length >= 2) return list.slice(0, 3);
    }

    // 1b. Greeting & Introduction context
    if (lower.includes('kyara') || lower.includes('good morning') || lower.includes('good afternoon') || lower.includes('good evening') || lower.includes('namaste') || lower.includes('hello')) {
      list.push({ text: 'Check live lot cutting status' });
      list.push({ text: 'Show running lots for SS' });
      list.push({ text: 'Accessory & trims stock overview' });
      return list;
    }

    // 2. Production & Cutting floor context
    if (lower.includes('cutting') || lower.includes('lot') || lower.includes('job order') || lower.includes('wip') || lower.includes('pipeline')) {
      list.push({ text: 'Winter pipeline pendency' });
      list.push({ text: 'Summer pipeline pendency' });
      list.push({ text: 'WIP production status of current lots' });
      list.push({ text: 'Check live lot cutting status' });
      return list;
    }

    // 3. Accessory & Inventory context
    if (lower.includes('accessory') || lower.includes('trim') || lower.includes('zipper') || lower.includes('stock') || lower.includes('godown')) {
      list.push({ text: 'Accessory storage overview and operational solutions' });
      list.push({ text: 'Check warehouse godown rack locations' });
      list.push({ text: 'Show recent accessory issue logs report' });
      return list;
    }

    // 4. Code & Technical context
    if (text.includes('```') || lower.includes('function') || lower.includes('select') || lower.includes('api')) {
      list.push({ text: 'Explain this logic step-by-step' });
      list.push({ text: 'Show edge cases and performance optimization' });
      list.push({ text: 'Provide unit test examples for this code' });
      return list;
    }

    // 5. Task & Daily Management context
    if (lower.includes('task') || lower.includes('schedule') || lower.includes('deadline') || lower.includes('meeting')) {
      list.push({ text: 'Help me organize my day: high priority tasks and upcoming deadlines' });
      list.push({ text: 'Draft professional leadership progress update' });
      list.push({ text: 'Identify overdue tasks needing supervisor attention' });
      return list;
    }

    // 6. Factory General suggestions
    list.push({ text: 'Check overall cutting status' });
    list.push({ text: 'Summary of active garment orders' });

    return list;
  }, [text, customFollowups]);

  if (!suggestions.length || !onSendFollowup) return null;

  return (
    <div className="ai-followup-container">
      <div className="ai-followup-header">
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
            
            <span className="ai-followup-chip-text">{typeof item === 'string' ? item : item.text}</span>
            <ArrowRight style={{ width: '11px', height: '11px', opacity: 0.6, flexShrink: 0 }} />
          </button>
        ))}
      </div>
    </div>
  );
}

