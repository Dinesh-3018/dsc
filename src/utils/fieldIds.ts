export const errorId = (id: string) => `${id}-error`

/** Ties an input to its error message for assistive technology. */
export function errorProps(id: string, error?: string) {
  return {
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? errorId(id) : undefined,
  }
}
