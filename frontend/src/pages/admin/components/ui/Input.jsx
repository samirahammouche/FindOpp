import { useId } from 'react'
import { Icon, IconBlob } from './Icon.jsx'
import './Input.css'

export function TextField({ label, className = '', ...props }) {
  const id = useId()
  return (
    <div className={`ui-field ${className}`}>
      <label className="visually-hidden" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="ui-input" {...props} />
    </div>
  )
}

export function SearchField({ label = 'Search', className = '', blobColor = 'blue', ...props }) {
  const id = useId()
  return (
    <div className={`ui-search ${className}`}>
      <IconBlob icon="search" color={blobColor} size={23} iconSize={13} tone="navy" className="ui-search__icon" />
      <label className="visually-hidden" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="ui-search__input" type="search" {...props} />
    </div>
  )
}

export function TextArea({ label, className = '', ...props }) {
  const id = useId()
  return (
    <div className={`ui-field ${className}`}>
      <label className="modal-field-label" htmlFor={id}>
        {label}
      </label>
      <textarea id={id} className="ui-textarea" {...props} />
    </div>
  )
}

export function SelectField({ label, options, value, onChange, className = '' }) {
  const id = useId()
  return (
    <div className={`ui-select ${className}`}>
      <label className="visually-hidden" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="ui-select__control" value={value} onChange={onChange}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <Icon name="chevron" size={14} tone="secondary" className="ui-select__chevron" />
    </div>
  )
}
