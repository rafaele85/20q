import { useTranslation } from '../i18n/useTranslation';

type TopRightDropdownProps = {
  show: boolean;
  onQuit: () => void;
  userAvatar: string;
};

export const TopRightDropdown = ({
 show, onQuit, userAvatar, 
}: TopRightDropdownProps) => {
  const { t } = useTranslation();
  
  if (!show) {
    return null;
  }

  return (
    <div className="flex justify-end p-4">
      <div className="relative">
        <button
          className="flex items-center space-x-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-lg px-3 py-2 text-white transition-colors"
          onClick={onQuit}
        >
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm">
            {userAvatar}
          </div>
          <span className="text-sm">{t('common.quit')}</span>
        </button>
      </div>
    </div>
  );
};
