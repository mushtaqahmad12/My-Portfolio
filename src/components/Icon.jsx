const paths = {
  whatsapp: 'M20.5 11.7a8.5 8.5 0 0 1-12.7 7.4L3 20.5l1.4-4.6a8.5 8.5 0 1 1 16.1-4.2ZM9 8l-1 .4c-1 1.8 2.3 5.9 5 6.8 1.6.5 2.6-.6 2.7-1.5l-2.4-1.2-1 1c-1.4-.6-2.3-1.6-2.8-2.8l.7-.8L9 8Z',
  email: 'M3 6h18v12H3zM3 7l9 6 9-6',
  download: 'M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4',
  external: 'M13 5h6v6m0-6-9 9m6-1v6H5V8h6',
  close: 'm6 6 12 12M18 6 6 18',
  work: 'M3 7h18v13H3zM8 7V4h8v3M3 12h18m-11 0v2h4v-2',
  code: 'm8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18',
  about: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20a8 8 0 0 1 16 0',
}

export default function Icon({ name }) {
  return (
    <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
