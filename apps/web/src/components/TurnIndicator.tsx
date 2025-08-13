type TurnIndicatorProps = {
  show: boolean;
};

export const TurnIndicator = ({ show }: TurnIndicatorProps) => {
  if (!show) {
    return null;
  }

  return (
    <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
  );
};
