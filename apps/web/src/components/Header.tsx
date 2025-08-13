type HeaderProps = {
  connected: boolean;
};

export const Header = ({ connected }: HeaderProps) => {
  return (
    <>
      <div className="flex items-center justify-center mb-8">
        <h1 className="text-6xl font-bold text-white">
          20Q Game
        </h1>
        {connected ? (
          <div className="ml-4 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
        ) : (
          <div className="ml-4 w-3 h-3 bg-red-500 rounded-full"></div>
        )}
      </div>
      <p className="text-xl text-gray-200 mb-8">
        Challenge the AI Game Master with yes/no questions
      </p>
    </>
  );
};
