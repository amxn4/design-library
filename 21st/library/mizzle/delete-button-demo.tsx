"use client"

import { DeleteButton } from "@/components/mizzle/widgets/delete-button"

const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })

export default function DeleteButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-center gap-3">
        <DeleteButton onConfirm={() => wait(1200)} />
        <DeleteButton
          label="Delete account"
          onConfirm={async () => {
            await wait(1200)
            throw new Error("The server refused")
          }}
        />
      </div>
      <p className="text-[13px] text-muted-foreground">
        Hold either one. A quick tap only gets a hint.
      </p>
    </div>
  )
}
