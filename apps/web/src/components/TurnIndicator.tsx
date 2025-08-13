type TurnIndicatorProps = {
  show: boolean;
};

export const TurnIndicator = ({ show }: TurnIndicatorProps) => {
  if (!show) {
    return null;
  }

  return (
    <div className="text-orange-400 text-lg animate-pulse">
      👈
    </div>
  );
};
