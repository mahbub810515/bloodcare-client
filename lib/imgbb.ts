import { uploadImage } from "@/lib/actions/upload"
import { unwrapAction } from "@/lib/action-result"

export async function uploadToImgBB(file: File): Promise<string> {
  const result = await uploadImage(file)
  const data = unwrapAction(result)
  return data.imageUrl
}
