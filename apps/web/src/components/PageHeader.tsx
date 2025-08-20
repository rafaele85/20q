type PageHeaderProps = {
  title: string;
  description: string;
};

export const PageHeader = ({ title, description }: PageHeaderProps) => {
  return (
    <>
      <h1 className="font-sans text-2xl font-bold text-white mb-2 text-center leading-tight tracking-tight">{title}</h1>
      <p className="font-sans text-base text-white/70 text-center leading-relaxed">{description}</p>
    </>
  );
};