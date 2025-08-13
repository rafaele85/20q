type HostBadgeProps = {
  show: boolean;
};

export const HostBadge = ({ show }: HostBadgeProps) => {
  if (!show) {
    return null;
  }

  return (
    <span className="text-yellow-400 text-xs">HOST</span>
  );
};
