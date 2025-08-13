type AvatarPlaceholderProps = {
  avatar?: string;
}

export const AvatarPlaceholder = ({ avatar = '👤' }: AvatarPlaceholderProps) => {
  return (
    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-lg border border-white/20">
      {avatar}
    </div>
  );
};
