import '@umstack/core/css/listbox'
import { CollectionElement, CollectionItemElement, CollectionSectionElement } from './collection.js'

export class UmListbox extends CollectionElement {
  protected readonly kind = 'listbox' as const
}

export class UmListboxItem extends CollectionItemElement {
  protected readonly kind = 'listbox' as const
}

export class UmListboxSection extends CollectionSectionElement {
  protected readonly kind = 'listbox' as const
}
