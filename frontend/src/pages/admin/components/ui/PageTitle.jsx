import './PageTitle.css'

export default function PageTitle({ text, italic, subtitle, className = '' }) {
  return (
    <div className={`page-title ${className}`}>
      <h2 className="page-title__heading">
        {text} {italic ? <em className="page-title__italic">{italic}</em> : null}
      </h2>
      {subtitle ? <p className="page-title__subtitle">{subtitle}</p> : null}
    </div>
  )
}
