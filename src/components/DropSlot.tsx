import { useDroppable } from '@dnd-kit/core';
import type { Criterion, Option } from '../types';

interface Props {
  criterion: Criterion;
  selectedOption: Option | undefined;
  onClear: () => void;
}

export default function DropSlot({ criterion, selectedOption, onClear }: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: `slot-${criterion.id}`,
    data: { criterionId: criterion.id },
  });

  const sign = selectedOption && selectedOption.points >= 0 ? '+' : '';

  return (
    <div
      ref={setNodeRef}
      className={[
        'drop-slot flex items-center justify-between gap-2 px-3',
        isOver ? 'is-over' : '',
        selectedOption ? 'is-filled' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {selectedOption ? (
        <>
          <div className="flex items-center gap-2 min-w-0">
            {selectedOption.isKnockout && (
              <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
            )}
            <span
              className={`font-medium text-sm truncate ${
                selectedOption.isKnockout ? 'text-red-700' : 'text-slate-800'
              }`}
            >
              {selectedOption.label}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${
                selectedOption.isKnockout
                  ? 'bg-red-100 text-red-700'
                  : selectedOption.points > 0
                  ? 'bg-green-50 text-green-700'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {sign}{selectedOption.points}
            </span>
            <button
              onClick={onClear}
              className="text-slate-400 hover:text-slate-600 text-lg leading-none"
              aria-label="Remover seleção"
            >
              ×
            </button>
          </div>
        </>
      ) : (
        <span className="text-slate-400 text-sm">
          {isOver ? 'Solte aqui' : 'Arraste uma opção ou clique abaixo'}
        </span>
      )}
    </div>
  );
}
