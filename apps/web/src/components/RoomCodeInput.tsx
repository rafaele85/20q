import { useTranslation } from '../i18n/useTranslation';

type RoomCodeInputProps = {
  value: string;
  onChange: (value: string) => void;
};

export const RoomCodeInput = ({ value, onChange }: RoomCodeInputProps) => {
  const { t } = useTranslation();

  return (
    <div className="mb-6 p-4 bg-blue-500/10 border border-blue-400/30 rounded-xl">
      <label className="block font-sans text-sm font-medium text-blue-200 mb-2 leading-normal">
        {t('joinGame.roomCode')}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        className="font-mono w-full h-12 px-4 bg-blue-900/30 border-2 border-blue-400/50 rounded-xl text-white placeholder-blue-300/60 focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-400/50 text-center text-lg tracking-widest transition-all duration-200 leading-normal"
        placeholder="ABCDEF"
        maxLength={6}
      />
    </div>
  );
};