import { useTranslation } from '../i18n/useTranslation';

type PlayerSetupProps = {
  nickname: string;
  selectedAvatar: string;
  onNicknameChange: (nickname: string) => void;
  onAvatarChange: (avatar: string) => void;
}

const avatarOptions = [
  '👤',
'😊',
'🎭',
'🤖',
'🦸',
'🧙',
'👑',
'🎨',
  '🌟',
'🔥',
'⚡',
'🌈',
'🎯',
'🎪',
'🎲',
'🎸',
];

export const PlayerSetup = ({
  nickname,
  selectedAvatar,
  onNicknameChange,
  onAvatarChange,
}: PlayerSetupProps) => {
  const { t } = useTranslation();

  return (
    <>
      {/* Nickname Input */}
      <div className="mb-6 p-4 bg-green-500/10 border border-green-400/30 rounded-xl">
        <label className="block text-green-200 text-sm font-medium mb-2">
          {t('playerSetup.nickname')}
        </label>
        <input
          type="text"
          value={nickname}
          onChange={(e) => onNicknameChange(e.target.value)}
          className="w-full px-4 py-3 bg-green-900/30 border-2 border-green-400/50 rounded-xl text-white placeholder-green-300/60 focus:outline-none focus:border-green-300 focus:ring-4 focus:ring-green-400/50 transition-all duration-200"
          placeholder={t('playerSetup.nickname')}
          maxLength={20}
        />
      </div>

      {/* Avatar Selection */}
      <div className="mb-8">
        <label className="block text-white/80 text-sm font-medium mb-4 text-center">
          {t('playerSetup.selectAvatar')}
        </label>
        <div className="grid grid-cols-4 gap-3 max-w-sm mx-auto">
          {avatarOptions.map((avatar) => (
            <button
              key={avatar}
              onClick={() => onAvatarChange(avatar)}
              className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all duration-200 focus:outline-none ${
                selectedAvatar === avatar
                  ? 'bg-green-600 border-2 border-green-400 scale-110 shadow-lg shadow-green-500/50 focus:ring-4 focus:ring-green-400/50'
                  : 'bg-white/10 border border-white/20 hover:bg-white/20 focus:bg-white/20 shadow-md hover:shadow-lg hover:shadow-white/25 focus:shadow-lg focus:shadow-white/25 transform hover:scale-105 hover:-translate-y-0.5 focus:scale-105 focus:-translate-y-0.5 focus:ring-4 focus:ring-white/30'
              }`}
            >
              {avatar}
            </button>
          ))}
        </div>
      </div>
    </>
  );
};
