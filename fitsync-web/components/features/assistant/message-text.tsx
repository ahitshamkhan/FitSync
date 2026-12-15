import { Fragment } from "react"

/** "a **b** c" -> a <strong>b</strong> c */
function Inline({ text }: { text: string }) {
  return text.split("**").map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  )
}

/**
 * Shows an assistant answer: paragraphs, "- " lists and **bold**.
 * It builds React elements and never sets HTML, so an answer can't inject markup.
 */
export function MessageText({ content }: { content: string }) {
  const blocks: { list: boolean; lines: string[] }[] = []
  for (const line of content.split("\n")) {
    const list = line.startsWith("- ")
    const text = list ? line.slice(2) : line
    const last = blocks[blocks.length - 1]
    if (list && last?.list) last.lines.push(text)
    else blocks.push({ list, lines: [text] })
  }

  return (
    <div className="flex flex-col gap-2">
      {blocks.map((block, i) =>
        block.list ? (
          <ul key={i} className="flex list-disc flex-col gap-1 pl-5">
            {block.lines.map((line, j) => (
              <li key={j}>
                <Inline text={line} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <Inline text={block.lines[0]} />
          </p>
        )
      )}
    </div>
  )
}
