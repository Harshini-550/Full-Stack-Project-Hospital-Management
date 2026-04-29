export default function ServiceCard({ title, description }) {
  return (
    <article className="serviceCard">
      <strong>{title}</strong>
      <p>{description}</p>
    </article>
  );
}
