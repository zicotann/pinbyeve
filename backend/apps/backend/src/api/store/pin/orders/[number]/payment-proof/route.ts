import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { uploadFilesWorkflow } from "@medusajs/core-flows"
import { attachPinReceiptWorkflow } from "../../../../../../workflows/pin/attach-receipt"

function safeFilename(name: string): string {
  const base = name.replace(/^.*[\\/]/, "")
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_")
  return cleaned || "receipt"
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const number = String(req.params.number || "").trim()
  const file = req.file

  if (!file) {
    return res.status(400).json({ error: "Attach a receipt image or PDF." })
  }

  if (!file.mimetype.startsWith("image/") && file.mimetype !== "application/pdf") {
    return res.status(400).json({ error: "Upload a receipt image or PDF." })
  }

  const { result } = await uploadFilesWorkflow(req.scope).run({
    input: {
      files: [
        {
          filename: safeFilename(file.originalname),
          mimeType: file.mimetype,
          content: file.buffer.toString("base64"),
          access: "public",
        },
      ],
    },
  })

  const uploaded = result[0]
  if (!uploaded) {
    return res.status(400).json({ error: "The receipt could not be uploaded." })
  }

  await attachPinReceiptWorkflow(req.scope).run({
    input: {
      orderNumber: number,
      url: uploaded.url,
      fileId: uploaded.id,
      mimeType: file.mimetype,
    },
  })

  return res.json({ url: uploaded.url })
}
