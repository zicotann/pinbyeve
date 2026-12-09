import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import type { IFileModuleService } from "@medusajs/framework/types"

function contentTypeFor(filename: string): string {
  const extension = filename.split(".").pop()?.toLowerCase()
  switch (extension) {
    case "png":
      return "image/png"
    case "webp":
      return "image/webp"
    case "gif":
      return "image/gif"
    case "pdf":
      return "application/pdf"
    case "jpg":
    case "jpeg":
    default:
      return "image/jpeg"
  }
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const fileId = String(req.params.fileId || "")

  if (!fileId) {
    return res.status(404).json({ error: "File not found." })
  }

  const fileModule = req.scope.resolve(Modules.FILE) as IFileModuleService
  try {
    const stream = await fileModule.getDownloadStream(fileId)
    res.setHeader("Content-Type", contentTypeFor(fileId))
    stream.pipe(res)
  } catch {
    return res.status(404).json({ error: "File not found." })
  }
}
