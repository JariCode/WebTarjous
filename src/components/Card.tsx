import { useId, type ReactNode } from 'react';

interface CardProps {
  title: string;
  children: ReactNode; // ReactNode = mitä tahansa, mitä React osaa näyttää
}

export function Card({ title, children }: CardProps) {
  const titleId = useId();
  return (
    <section className="card pixel" aria-labelledby={titleId}>
      <h2 id={titleId} className="card-title">
        {title}
      </h2>
      {children}
    </section>
  );
}
