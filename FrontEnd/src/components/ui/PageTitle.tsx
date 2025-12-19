import React from "react";

type PageTitleProps = {
  title: string;
  subtitle?: string;
  right?: React.ReactNode; // por si un día quieres un botón a la derecha
  className?: string;
};

const PageTitle: React.FC<PageTitleProps> = ({
  title,
  subtitle,
  right,
  className,
}) => {
  return (
    <header className={`page-title ${className ?? ""}`}>
      <div className="page-title__text">
        <h1 className="page-title__h1">{title}</h1>
        {subtitle && <p className="page-title__subtitle">{subtitle}</p>}
      </div>

      {right && <div className="page-title__right">{right}</div>}
    </header>
  );
};

export default PageTitle;
