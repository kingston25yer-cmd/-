import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Pencil,
  Plus,
  RotateCcw,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';

interface ManageBarProps {
  manageMode: boolean;
  onToggleManage: () => void;
  addLabel?: string;
  onAdd?: () => void;
  onRestoreDefaults?: () => void;
  restoreLabel?: string;
}

/** Consistent quiet toolbar to toggle content management mode inside any room. */
export const ManageBar: React.FC<ManageBarProps> = ({
  manageMode,
  onToggleManage,
  addLabel = 'إضافة جديد',
  onAdd,
  onRestoreDefaults,
  restoreLabel = 'استعادة الافتراضي',
}) => {
  const [confirmRestore, setConfirmRestore] = useState(false);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="min-h-[42px] px-4 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/60 text-[#F5EFE1] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#145d3e] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C9A34A]" />
          <span>{addLabel}</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          setConfirmRestore(false);
          onToggleManage();
        }}
        className={`min-h-[42px] px-4 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
          manageMode
            ? 'bg-[#8B1018]/35 border-[#C9A34A] text-[#C9A34A]'
            : 'bg-[#071E14]/80 border-[#C9A34A]/35 text-[#D5CCB6] hover:text-[#F5EFE1] hover:border-[#C9A34A]/65'
        }`}
      >
        {manageMode ? <Check className="w-4 h-4" /> : <Settings2 className="w-4 h-4 text-[#C9A34A]" />}
        <span>{manageMode ? 'إنهاء الإدارة' : 'إدارة المحتوى'}</span>
      </button>

      {manageMode && onRestoreDefaults && (
        !confirmRestore ? (
          <button
            type="button"
            onClick={() => setConfirmRestore(true)}
            className="min-h-[42px] px-3.5 rounded-xl bg-[#071E14]/75 border border-[#C9A34A]/30 text-[#D5CCB6] text-xs inline-flex items-center gap-1.5 hover:text-[#C9A34A] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{restoreLabel}</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#8B1018]/30 border border-[#8B1018]/75">
            <span className="text-[11px] text-[#F5EFE1]">استعادة القائمة؟</span>
            <button
              type="button"
              onClick={() => {
                onRestoreDefaults();
                setConfirmRestore(false);
              }}
              className="min-h-[34px] px-2.5 rounded-lg bg-[#8B1018] text-[#F5EFE1] text-[11px] font-medium cursor-pointer"
            >
              نعم
            </button>
            <button
              type="button"
              onClick={() => setConfirmRestore(false)}
              className="min-h-[34px] px-2 rounded-lg text-[#D5CCB6] text-[11px] cursor-pointer"
            >
              لا
            </button>
          </div>
        )
      )}
    </div>
  );
};

interface ItemManageActionsProps {
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  disableUp?: boolean;
  disableDown?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  compact?: boolean;
}

/** Inline touch-friendly edit, reorder, and safe delete buttons shown in Manage Mode. */
export const ItemManageActions: React.FC<ItemManageActionsProps> = ({
  onMoveUp,
  onMoveDown,
  disableUp,
  disableDown,
  onEdit,
  onDelete,
  compact = false,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const btnSize = compact ? 'min-w-[36px] min-h-[36px]' : 'min-w-[40px] min-h-[40px]';

  if (confirmingDelete && onDelete) {
    return (
      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <span className="text-[11px] text-[#F5EFE1]">حذف؟</span>
        <button
          type="button"
          onClick={() => {
            setConfirmingDelete(false);
            onDelete();
          }}
          className="min-h-[34px] px-2.5 rounded-lg bg-[#8B1018] text-[#F5EFE1] text-[11px] font-medium cursor-pointer"
        >
          تأكيد
        </button>
        <button
          type="button"
          onClick={() => setConfirmingDelete(false)}
          className="min-h-[34px] px-2 rounded-lg border border-[#C9A34A]/30 text-[#D5CCB6] text-[11px] cursor-pointer"
          aria-label="إلغاء الحذف"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
      {onMoveUp && (
        <button
          type="button"
          disabled={disableUp}
          onClick={onMoveUp}
          className={`${btnSize} rounded-xl border border-[#C9A34A]/25 text-[#D5CCB6] hover:text-[#C9A34A] hover:border-[#C9A34A]/60 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer`}
          aria-label="تحريك للأعلى"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
      )}
      {onMoveDown && (
        <button
          type="button"
          disabled={disableDown}
          onClick={onMoveDown}
          className={`${btnSize} rounded-xl border border-[#C9A34A]/25 text-[#D5CCB6] hover:text-[#C9A34A] hover:border-[#C9A34A]/60 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer`}
          aria-label="تحريك للأسفل"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className={`${btnSize} rounded-xl border border-[#C9A34A]/35 text-[#C9A34A] hover:bg-[#C9A34A]/15 flex items-center justify-center cursor-pointer`}
          aria-label="تعديل"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
      )}
      {onDelete && (
        <button
          type="button"
          onClick={() => setConfirmingDelete(true)}
          className={`${btnSize} rounded-xl border border-[#8B1018]/55 text-[#e15c64] hover:bg-[#8B1018]/25 flex items-center justify-center cursor-pointer`}
          aria-label="حذف"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
