/**
 * A template sentence rule: when `pattern` matches an English sentence the services assembled
 * ("Continue: <title>"), `render` returns its Arabic. `translate` turns an inner piece (a seed
 * title, a name) into Arabic through the same dictionaries, so rules can nest.
 */
export type ArabicRule = readonly [
  pattern: RegExp,
  render: (match: RegExpMatchArray, translate: (text: string) => string) => string,
]
