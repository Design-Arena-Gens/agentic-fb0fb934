export type Slide = {
  title: string;
  bullets: string[];
  notes?: string;
};

export function SlidePreview({ slide }: { slide: Slide }) {
  return (
    <div className="slide">
      <h3>{slide.title}</h3>
      {slide.bullets.length > 0 && (
        <ul>
          {slide.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
      {slide.notes && <div className="badge">Presenter notes included</div>}
    </div>
  );
}
