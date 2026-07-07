import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface FileItem {
  id: string
  name: string
  type: 'file' | 'directory'
  size: number
  modifiedAt: Date
  path: string
  content?: string
}

const generateId = () => Math.random().toString(36).substring(2, 15)

export const useFilesStore = defineStore('files', () => {
  const files = ref<FileItem[]>([])
  const currentPath = ref<string>('/')
  const selectedFileId = ref<string | null>(null)
  const openFiles = ref<string[]>([])
  const activeFileId = ref<string | null>(null)
  const loading = ref(false)

  function setFiles(newFiles: FileItem[]) {
    files.value = newFiles
  }

  function setCurrentPath(path: string) {
    currentPath.value = path
  }

  function selectFile(id: string | null) {
    selectedFileId.value = id
  }

  function openFile(id: string) {
    if (!openFiles.value.includes(id)) {
      openFiles.value = [...openFiles.value, id]
    }
    activeFileId.value = id
  }

  function closeFile(id: string) {
    const newOpenFiles = openFiles.value.filter((fid) => fid !== id)
    let newActiveId = activeFileId.value
    if (activeFileId.value === id) {
      newActiveId = newOpenFiles.length > 0 ? newOpenFiles[newOpenFiles.length - 1] : null
    }
    openFiles.value = newOpenFiles
    activeFileId.value = newActiveId
  }

  function closeAllFiles() {
    openFiles.value = []
    activeFileId.value = null
  }

  function setActiveFile(id: string) {
    activeFileId.value = id
  }

  function setLoading(newLoading: boolean) {
    loading.value = newLoading
  }

  function createFile(path: string, name: string, content: string = '') {
    files.value = [
      ...files.value,
      {
        id: generateId(),
        name,
        type: 'file' as const,
        size: content.length,
        modifiedAt: new Date(),
        path: `${path}/${name}`,
        content,
      },
    ]
  }

  function createDirectory(path: string, name: string) {
    files.value = [
      ...files.value,
      {
        id: generateId(),
        name,
        type: 'directory' as const,
        size: 0,
        modifiedAt: new Date(),
        path: `${path}/${name}`,
      },
    ]
  }

  function deleteFile(path: string) {
    files.value = files.value.filter((f) => f.path !== path)
  }

  function updateFileContent(path: string, content: string) {
    files.value = files.value.map((f) =>
      f.path === path
        ? { ...f, content, size: content.length, modifiedAt: new Date() }
        : f
    )
  }

  return {
    files,
    currentPath,
    selectedFileId,
    openFiles,
    activeFileId,
    loading,
    setFiles,
    setCurrentPath,
    selectFile,
    openFile,
    closeFile,
    closeAllFiles,
    setActiveFile,
    setLoading,
    createFile,
    createDirectory,
    deleteFile,
    updateFileContent,
  }
})
