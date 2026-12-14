import { createCn } from "cn/config";

// `cn` merges Tailwind classes so a later class wins over an earlier one of the
// same kind. It only knows Tailwind's built-in names, so the custom sizes and
// shadows from app/globals.css are registered here. Without this, `text-label`
// would be read as a colour and `cn("text-label", "text-muted-foreground")`
// would drop one of them. Keep this list in step with the @theme block.
export const cn = createCn({
  extend: {
    theme: {
      text: ["label", "meta", "lead", "title"],
      shadow: ["card", "glow", "pop", "dialog"],
    },
  },
});
