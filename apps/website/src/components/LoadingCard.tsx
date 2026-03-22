export function LoadingCard() {
  return (
    <article className="card card--loading" aria-label="読み込み中">
      <div className="skeleton-content">
        <div className="skeleton skeleton--header" />
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--title skeleton--title-short" />
        <div className="skeleton skeleton--body" />
        <div className="skeleton skeleton--body" />
        <div className="skeleton skeleton--stats" />
        <div className="skeleton skeleton--tags" />
      </div>
    </article>
  );
}
