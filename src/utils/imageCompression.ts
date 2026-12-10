export const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024 // 10 MB

export function isSupportedSubmissionFile(file: File): { ok: true; kind: 'image' | 'pdf' } | { ok: false; error: string } {
  if (file.type === 'application/pdf') {
    if (file.size > MAX_PDF_BYTES) {
      return { ok: false, error: 'PDF file size exceeds the 10 MB limit.' }
    }
    return { ok: true, kind: 'pdf' }
  }
  if (file.type.startsWith('image/')) {
    if (file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: 'Image file size exceeds the 5 MB limit.' }
    }
    return { ok: true, kind: 'image' }
  }
  return { ok: false, error: 'Please upload an image (JPG, PNG, WebP) or a PDF file.' }
}

export async function compressImage(file: File, maxDimension = 1280, quality = 0.78): Promise<File> {
  if (!file.type.startsWith('image/')) return file
  if (file.type === 'image/svg+xml' || file.size < 250 * 1024) return file

  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        let { width, height } = img
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width)
            width = maxDimension
          } else {
            width = Math.round((width * maxDimension) / height)
            height = maxDimension
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(file)
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) {
              resolve(file)
            } else {
              const compressedFile = new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
                type: 'image/jpeg',
                lastModified: Date.now(),
              })
              resolve(compressedFile)
            }
          },
          'image/jpeg',
          quality,
        )
      }
      img.onerror = () => resolve(file)
      img.src = e.target?.result as string
    }
    reader.onerror = () => resolve(file)
    reader.readAsDataURL(file)
  })
}

export async function fileToBase64(file: File): Promise<{ base64: string; mimeType: string; fileName: string }> {
  const prepared = file.type.startsWith('image/') ? await compressImage(file) : file

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve({
        base64: result,
        mimeType: prepared.type || 'application/octet-stream',
        fileName: prepared.name,
      })
    }
    reader.onerror = (error) => reject(error)
    reader.readAsDataURL(prepared)
  })
}
