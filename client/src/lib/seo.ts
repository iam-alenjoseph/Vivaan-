export function setPageSEO(title: string, description?: string) {
  document.title = title.includes('VIVAAN') ? title : `${title} | VIVAAN Toy Store`;
  if (description) {
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description);
  }
}
