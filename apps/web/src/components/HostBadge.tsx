import { useTranslation } from '../i18n/useTranslation';

type HostBadgeProps = {
  show: boolean;
};

export const HostBadge = ({ show }: HostBadgeProps) => {
  const { t } = useTranslation();
  
  if (!show) {
    return null;
  }

  return (
    <span className="text-yellow-400 text-xs">{t('lobby.hostBadge')}</span>
  );
};
