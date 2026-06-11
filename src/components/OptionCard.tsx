import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Option } from '../types';

interface Props {
  option: Option;
  criterionId: string;
  selected?: boolean;
  onSelect?: () => void;
  compact?: boolean;
}

export default function OptionCard({ option, criterionId, selected, onSelect, compact }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `option-${criterionId}-${option.id}`,
    data: { optionId: option.id, criterionId },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  const sign = option.points >= 0 ? '+' : '';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onSelect}
      className={[
        'drag-card flex items-center justify-between gap-2 rounded-lg border px-3 select-none transition-all',
        compact ? 'py-2 text-sm w-full' : 'py-2.5',
        selected
          ? 'border-indigo-400 bg-indigo-50 text-indigo-800'
          : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50',
        option.isKnockout && !selected ? 'border-red-200' : '',
        option.isKnockout && selected ? 'border-red-400 bg-red-50 text-red-800' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="flex items-center gap-2">
        {option.isKnockout && (
          <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" title="Red flag" />
        )}
        <span className="font-medium leading-snug">{option.label}</span>
      </span>
      <span
        className={[
          'text-xs font-bold px-1.5 py-0.5 rounded-md flex-shrink-0',
          option.isKnockout && selected
            ? 'bg-red-100 text-red-700'
            : option.isKnockout
            ? 'bg-red-50 text-red-500'
            : option.points > 0
            ? 'bg-green-50 text-green-700'
            : option.points < 0
            ? 'bg-red-50 text-red-700'
            : 'bg-slate-100 text-slate-500',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {sign}{option.points}
      </span>
    </div>
  );
}
