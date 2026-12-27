import React, { useRef, useState } from 'react';
import {
  Bell,
  Download,
  RotateCcw,
  Share2,
  Smartphone,
  Type,
  Upload,
  Volume2,
  VolumeX,
  Vibrate,
  X,
} from 'lucide-react';
import { AppSettings } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { CornerOrnaments, GoldDivider } from './SanctuaryFrame';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => boolean;
  onResetAll: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetAll,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [confirmReset, setConfirmReset] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);
  const [backupFeedback, setBackupFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const ok = onImportBackup(text);
      setBackupFeedback(
        ok
          ? 'تم استيراد النسخة الاحتياطية وتحديث جميع الغرف بنجاح.'
          : 'تعذّر قراءة الملف. تأكد أنه ملف نسخة احتياطية JSON صحيح.'
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleToggleNotifications = async () => {
    if (!('Notification' in window)) {
      setNotifFeedback('المتصفح الحالي لا يدعم إشعارات النظام، وسيعمل المنبّه داخل التطبيق.');
      return;
    }
    if (settings.notificationsEnabled) {
      onUpdateSettings({ notificationsEnabled: false });
      setNotifFeedback('تم إيقاف إشعارات النظام مع بقاء صوت المنبّه داخل التطبيق.');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        onUpdateSettings({ notificationsEnabled: true });
        setNotifFeedback('تم تفعيل إشعارات المنبّهات بنجاح.');
      } else {
        onUpdateSettings({ notificationsEnabled: false });
        setNotifFeedback('لم يتم السماح بالإشعارات؛ سيبقى التنبيه الصوتي نشطاً داخل التطبيق.');
      }
    } catch {
      setNotifFeedback('تعذّر طلب صلاحية الإشعارات.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-md sanctuary-card rounded-t-3xl sm:rounded-3xl p-6 max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="الإعدادات والتثبيت"
      >
        <CornerOrnaments size="sm" />

        {/* Mobile drag handle */}
        <div className="sm:hidden w-10 h-1 bg-[#C9A34A]/45 rounded-full mx-auto mb-4" aria-hidden="true" />

        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-bold text-[#C9A34A]">
            الإعدادات والتثبيت
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#C9A34A]/35 text-[#F5EFE1] hover:border-[#C9A34A] transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <GoldDivider className="mb-5" />

        {/* Font scale */}
        <section className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-2 text-sm font-medium text-[#F5EFE1]">
              <Type className="w-4 h-4 text-[#C9A34A]" />
              <span>حجم خط القراءة</span>
            </span>
            <span className="text-xs text-[#C9A34A] tabular-nums">
              {Math.round(settings.fontScale * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0.9"
            max="1.45"
            step="0.05"
            value={settings.fontScale}
            onChange={(e) => onUpdateSettings({ fontScale: Number(e.target.value) })}
            className="w-full accent-[#C9A34A] h-2 rounded-lg cursor-pointer bg-[#071E14]"
          />
          <p
            className="mt-2.5 text-center font-arabic-script text-[#F5EFE1] bg-[#071E14]/60 rounded-xl py-2 px-3 border border-[#C9A34A]/20"
            style={{ fontSize: `${1.05 * settings.fontScale}rem` }}
          >
            السَّلَامُ عَلَيْكَ يَا أَبَا عَبْدِ اللَّهِ
          </p>
        </section>

        {/* Toggles */}
        <section className="space-y-2.5 mb-5">
          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className="w-full min-h-[50px] px-4 rounded-xl bg-[#071E14]/65 border border-[#C9A34A]/25 flex items-center justify-between hover:border-[#C9A34A]/50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-sm text-[#F5EFE1]">
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#2e8b61]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#c93840]" />
              )}
              <span>الأصوات الهادئة للتسبيح والمنبّه</span>
            </span>
            <span className={`text-xs font-medium ${settings.soundEnabled ? 'text-[#C9A34A]' : 'text-[#D5CCB6]/70'}`}>
              {settings.soundEnabled ? 'مفعّل' : 'موقوف'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
            className="w-full min-h-[50px] px-4 rounded-xl bg-[#071E14]/65 border border-[#C9A34A]/25 flex items-center justify-between hover:border-[#C9A34A]/50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-sm text-[#F5EFE1]">
              <Vibrate className="w-4 h-4 text-[#2e8b61]" />
              <span>الاهتزاز اللطيف عند التسبيح (Android)</span>
            </span>
            <span className={`text-xs font-medium ${settings.vibrationEnabled ? 'text-[#C9A34A]' : 'text-[#D5CCB6]/70'}`}>
              {settings.vibrationEnabled ? 'مفعّل' : 'موقوف'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleNotifications}
            className="w-full min-h-[50px] px-4 rounded-xl bg-[#071E14]/65 border border-[#C9A34A]/25 flex items-center justify-between hover:border-[#C9A34A]/50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-sm text-[#F5EFE1]">
              <Bell className="w-4 h-4 text-[#c93840]" />
              <span>إشعارات النظام للمنبّهات</span>
            </span>
            <span className={`text-xs font-medium ${settings.notificationsEnabled ? 'text-[#C9A34A]' : 'text-[#D5CCB6]/70'}`}>
              {settings.notificationsEnabled ? 'مفعّل' : 'تفعيل'}
            </span>
          </button>

          {notifFeedback && (
            <p className="text-xs text-[#D5CCB6] px-2 leading-relaxed">{notifFeedback}</p>
          )}
        </section>

        {/* Android / PWA Install section */}
        {!isInstalled && (
          <section className="mb-5 p-4 rounded-2xl bg-[#071E14]/70 border border-[#C9A34A]/30">
            <div className="flex items-center gap-2 mb-1.5 text-[#C9A34A] text-sm font-medium">
              <Smartphone className="w-4 h-4" />
              <span>تثبيت التطبيق على الهاتف</span>
            </div>
            <p className="text-xs text-[#D5CCB6] leading-relaxed mb-3">
              يعمل «بصيرتي» كتطبيق مستقل ومتوافق مع هواتف Android دون الحاجة لمتصفح في كل مرة.
            </p>
            {isInstallable ? (
              <button
                type="button"
                onClick={install}
                className="w-full min-h-[44px] rounded-xl bg-[#0F4A31] border border-[#C9A34A]/70 text-[#F5EFE1] text-sm font-medium hover:bg-[#145d3e] transition-colors cursor-pointer"
              >
                تثبيت «بصيرتي» الآن
              </button>
            ) : isIOS ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide((s) => !s)}
                  className="w-full min-h-[44px] rounded-xl bg-[#0F4A31] border border-[#C9A34A]/60 text-[#F5EFE1] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-[#C9A34A]" />
                  <span>طريقة التثبيت على iPhone / iPad</span>
                </button>
                {showIOSGuide && (
                  <p className="mt-2.5 text-xs text-[#D5CCB6] leading-relaxed">
                    اضغط زر المشاركة في Safari ثم اختر «إضافة إلى الشاشة الرئيسية».
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs text-[#D5CCB6]/90">
                في متصفح Chrome على Android، افتح قائمة المتصفح (⋮) ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».
              </p>
            )}
          </section>
        )}

        <GoldDivider className="mb-4" />

        {/* Backup & Reset */}
        <section className="space-y-2.5 pb-safe">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onExportBackup}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#071E14]/65 border border-[#C9A34A]/35 text-[#F5EFE1] text-xs font-medium flex items-center justify-center gap-2 hover:border-[#C9A34A] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#C9A34A]" />
              <span>تصدير نسخة (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#071E14]/65 border border-[#C9A34A]/35 text-[#F5EFE1] text-xs font-medium flex items-center justify-center gap-2 hover:border-[#C9A34A] transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#5ac493]" />
              <span>استيراد نسخة (JSON)</span>
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
          />
          {backupFeedback && (
            <p className="text-xs text-[#C9A34A] text-center leading-relaxed">{backupFeedback}</p>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#8B1018]/20 border border-[#8B1018]/55 text-[#F5EFE1]/90 text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#8B1018]/35 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#c93840]" />
              <span>إعادة ضبط البيانات المحلية</span>
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-[#8B1018]/25 border border-[#8B1018]/75 text-center space-y-2">
              <p className="text-xs text-[#F5EFE1]">هل أنت متأكد من مسح التأملات والعدادات المحفوظة؟</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="flex-1 min-h-[42px] rounded-lg bg-[#8B1018] text-[#F5EFE1] text-xs font-medium cursor-pointer"
                >
                  نعم، إعادة الضبط
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 min-h-[42px] rounded-lg border border-[#C9A34A]/40 text-[#F5EFE1] text-xs font-medium cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
