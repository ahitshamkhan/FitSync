import type { FieldError, FieldErrors, FieldValues, Resolver } from "react-hook-form"
import type { z } from "zod"

/**
 * Connects a zod schema to react-hook-form.
 * (A few lines instead of the @hookform/resolvers package.)
 * Errors are keyed by field path, e.g. { steps: { type, message } }.
 */
export function zodResolver<Schema extends z.ZodType<FieldValues, FieldValues>>(
  schema: Schema
): Resolver<z.input<Schema>, unknown, z.output<Schema>> {
  return async (values) => {
    const result = await schema.safeParseAsync(values)
    if (result.success) {
      return { values: result.data, errors: {} }
    }

    const errors: Record<string, FieldError> = {}
    for (const issue of result.error.issues) {
      const path = issue.path.join(".")
      // Keep the first message per field: it is the most basic problem (e.g. "required").
      if (!errors[path]) errors[path] = { type: issue.code, message: issue.message }
    }
    return { values: {}, errors: toNested(errors) as FieldErrors<z.input<Schema>> }
  }
}

/** { "a.b": err } -> { a: { b: err } } so nested fields work with formState.errors. */
function toNested(flat: Record<string, FieldError>) {
  const out: Record<string, unknown> = {}
  for (const [path, err] of Object.entries(flat)) {
    const keys = path ? path.split(".") : ["root"]
    let node = out
    keys.forEach((k, i) => {
      if (i === keys.length - 1) node[k] = err
      else node = (node[k] ??= {}) as Record<string, unknown>
    })
  }
  return out
}
