import { Link } from 'react-router-dom';

const IDEAS = [
  ['Plan a small living room', 'Keep one walkway at least 75 cm wide, pick a sofa with raised legs so the floor stays visible, and use one large rug instead of several small ones. Wall-mounted shelves free up floor space.'],
  ['Make a kitchen that suits Indian cooking', 'Choose a strong chimney, a stain-resistant counter such as quartz or granite, and deep drawers for large vessels. Keep the sink, stove and fridge within a few steps of each other.'],
  ['Choose lighting room by room', 'Combine general light, task light and accent light. Warm white suits bedrooms and living rooms. Neutral white helps in kitchens and study corners.']
];

export default function Ideas() {
  return <div className="max-w-3xl mx-auto px-6 pt-28 pb-16 text-ink">
    <h1 className="text-3xl mb-8">Interior ideas</h1>
    {IDEAS.map(([title, text]) => <article key={title} className="border-t border-line py-6">
      <h2 className="text-xl mb-2">{title}</h2>
      <p className="leading-relaxed text-ink-soft">{text}</p>
    </article>)}
    <p>Want help with your space? <Link to="/interior-designers" className="text-brand underline">Find a designer in your city</Link>, or browse <Link to="/regional" className="text-brand underline">regional styles</Link>.</p>
  </div>;
}
