const steps = ['Cart', 'Details', 'Payment']

export default function CheckoutSteps({ current }: { current: number }) {
  return (
    <ol className="steps">
      {steps.map((step, index) => (
        <li
          key={step}
          className={index < current ? 'steps__item steps__item--done' : index === current ? 'steps__item steps__item--current' : 'steps__item'}
        >
          <span className="steps__number">{index + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  )
}
