type AvatarProps = {
  avatar: string;
}

export const Avatar = ({ avatar }: AvatarProps) => {
  return (
    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-lg border border-white/20">
      {avatar}
    </div>
  );
};
