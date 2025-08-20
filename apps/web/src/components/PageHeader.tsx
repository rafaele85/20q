type PageHeaderProps = {
  title: string;
  description: string;
};

export const PageHeader = ({ title, description }: PageHeaderProps) => {
  return (
    <>
      <h1 className="text-4xl font-bold text-white mb-2 text-center">{title}</h1>
      <p className="text-white/70 mb-5 text-center">{description}</p>
    </>
  );
};