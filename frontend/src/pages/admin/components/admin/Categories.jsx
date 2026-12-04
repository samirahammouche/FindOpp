import { IconBlob } from '../ui/Icon.jsx'
import PageTitle from '../ui/PageTitle.jsx'
import './Categories.css'

export default function Categories({ categories }) {
  return (
    <section id="categories" className="admin-section categories-section" aria-labelledby="categories-heading">
      <PageTitle
        className="categories-section__title"
        text="Categories and"
        italic="settings"
        subtitle="Clear categories and consistent application reviews."
      />
      <span id="categories-heading" className="visually-hidden">
        Categories and settings
      </span>

      <div className="categories-cards">
        {categories.map((category) => (
          <article className="category-card admin-card" key={category.id}>
            <IconBlob
              icon={category.icon}
              color={category.blob}
              size={52}
              iconSize={26}
              tone={
                category.id === 'hackathon'
                  ? 'royal'
                  : category.id === 'scholarship'
                    ? 'green'
                    : category.id === 'event'
                      ? 'amber'
                      : 'rose'
              }
            />
            <h3 className="category-card__name" style={{ color: category.color }}>
              {category.name}
            </h3>
            <p className="category-card__count">{category.count} live</p>
          </article>
        ))}
      </div>
    </section>
  )
}
