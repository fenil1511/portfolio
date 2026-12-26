const RESUME_MODULES = import.meta.glob(
  '/src/assets/resume/*.{pdf,PDF,png,PNG,jpg,JPG,jpeg,JPEG,webp,WEBP,gif,GIF,doc,DOC,docx,DOCX}',
  { eager: true, query: '?url', import: 'default' },
)

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif'])

function normalizeEntries(modulesMap) {
  return Object.entries(modulesMap)
    .map(([filePath, url]) => {
      const name = filePath.split('/').pop() ?? filePath
      const dotIndex = name.lastIndexOf('.')
      const extension = dotIndex >= 0 ? name.slice(dotIndex + 1).toLowerCase() : 'file'
      const isPdf = extension === 'pdf'
      const isImage = IMAGE_EXTENSIONS.has(extension)

      return {
        id: filePath,
        name,
        extension: extension.toUpperCase(),
        kind: isPdf ? 'pdf' : isImage ? 'image' : 'file',
        url,
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export const RESUME_FILES = normalizeEntries(RESUME_MODULES)
