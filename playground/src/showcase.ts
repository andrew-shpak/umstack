export function showcase(...sections: string[]): string {
  return `<div class="showcase">${sections.join('')}</div>`
}

export function section(label: string, content: string): string {
  return `<div class="showcase__section">
    <h3 class="showcase__label">${label}</h3>
    <div class="showcase__row">${content}</div>
  </div>`
}

export function item(label: string, content: string): string {
  return `<div class="showcase__item">
    <span class="showcase__item-label">${label}</span>
    ${content}
  </div>`
}

export function grid(content: string): string {
  return `<div class="showcase__grid">${content}</div>`
}
