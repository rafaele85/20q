import { useTranslation } from '../i18n/useTranslation';

type FormActionButtonsProps = {
  onBack: () => void;
  onSubmit: () => void;
  isLoading: boolean;
  isDisabled: boolean;
  submitText: string;
  loadingText: string;
  submitVariant?: 'green' | 'blue';
};

export const FormActionButtons = ({
  onBack,
  onSubmit,
  isLoading,
  isDisabled,
  submitText,
  loadingText,
  submitVariant = 'green',
}: FormActionButtonsProps) => {
  const { t } = useTranslation();
  
  const submitColorClasses = submitVariant === 'green' 
    ? 'bg-green-600 hover:bg-green-700 focus:bg-green-700 hover:shadow-green-500/25 focus:shadow-green-500/25 focus:ring-green-400/50'
    : 'bg-blue-600 hover:bg-blue-700 focus:bg-blue-700 hover:shadow-blue-500/25 focus:shadow-blue-500/25 focus:ring-blue-400/50';

  return (
    <div className="flex gap-3">
      <button
        onClick={onBack}
        className="font-sans bg-gray-600 hover:bg-gray-700 focus:bg-gray-700 text-white font-medium h-12 px-6 rounded-xl shadow-md hover:shadow-lg hover:shadow-gray-500/25 focus:shadow-lg focus:shadow-gray-500/25 hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-gray-400/50 transition-all duration-300"
      >
        {t('common.back')}
      </button>
      <button
        onClick={onSubmit}
        disabled={isDisabled || isLoading}
        className={`font-sans flex-1 ${submitColorClasses} disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold h-12 px-8 rounded-xl shadow-lg hover:shadow-2xl focus:shadow-2xl transform hover:scale-105 hover:-translate-y-0.5 focus:scale-105 focus:-translate-y-0.5 disabled:hover:scale-100 disabled:hover:translate-y-0 disabled:hover:shadow-lg focus:outline-none focus:ring-4 disabled:focus:ring-0 transition-all duration-300`}
      >
        {isLoading ? loadingText : submitText}
      </button>
    </div>
  );
};