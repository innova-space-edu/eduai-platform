// HTML extraction only: a small selector facade over the maintained parser and
// selector packages. No browser, network requests, or executable script context.
import { parse } from "parse5"
import { adapter, type Htmlparser2TreeAdapterMap } from "parse5-htmlparser2-tree-adapter"
import { isTag, type Element, type AnyNode, type ParentNode } from "domhandler"
import { selectAll, is } from "css-select"
import { removeElement, textContent } from "domutils"

class Selection {
  constructor(private readonly elements: Element[]) {}
  get length() { return this.elements.length }
  first() { return new Selection(this.elements.slice(0, 1)) }
  text() { return textContent(this.elements) }
  attr(name: string): string | undefined { return this.elements[0]?.attribs[name] }
  toArray() { return [...this.elements] }
  each(fn: (index: number, element: Element) => unknown) {
    this.elements.forEach((element, index) => fn(index, element))
    return this
  }
  map<T>(fn: (index: number, element: Element) => T) {
    return { get: () => this.elements.map((element, index) => fn(index, element)) }
  }
  find(selector: string) {
    return new Selection([...new Set(this.elements.flatMap(element => selectAll<AnyNode, Element>(selector, element)))])
  }
  parent(selector?: string) {
    const parents = this.elements.map(element => element.parent).filter((parent): parent is Element => Boolean(parent && isTag(parent)))
    return new Selection([...new Set(selector ? parents.filter(parent => is(parent, selector)) : parents)])
  }
  closest(selector: string) {
    const matched = new Set<Element>()
    for (const element of this.elements) {
      let current: Element | null = element
      while (current) {
        if (is(current, selector)) { matched.add(current); break }
        const parent: ParentNode | null = current.parent
        current = parent && isTag(parent) ? parent : null
      }
    }
    return new Selection([...matched])
  }
  remove() {
    this.elements.forEach(removeElement)
    return this
  }
}

export function loadHtml(html: string) {
  const document = parse<Htmlparser2TreeAdapterMap>(html, { treeAdapter: adapter })
  return (selector: string | Element) => new Selection(typeof selector === "string" ? selectAll<AnyNode, Element>(selector, document) : [selector])
}
