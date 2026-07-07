<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Folder,
  FileText,
  Plus,
  Upload,
  Trash2,
  MoreVertical,
  FilePlus,
  FolderOpenIcon,
  ChevronLeft,
} from 'lucide-vue-next'
import { useFilesStore, type FileItem } from '../store/filesStore'
import { useSettingsStore } from '../store/settingsStore'
import { storeToRefs } from 'pinia'

const filesStore = useFilesStore()
const { files, currentPath, openFiles } = storeToRefs(filesStore)
const { setCurrentPath, selectFile, openFile, createFile, createDirectory, deleteFile } = filesStore

const settingsStore = useSettingsStore()
const { showEditor } = storeToRefs(settingsStore)
const { toggleComponent } = settingsStore

const showMenu = ref<string | null>(null)
const showNewDialog = ref(false)
const newItemName = ref('')
const newItemType = ref<'file' | 'directory'>('file')
const pendingFile = ref<FileItem | null>(null)
const pendingDeleteFile = ref<FileItem | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'bmp']

const isImageFile = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase()
  return IMAGE_EXTENSIONS.includes(ext || '')
}

const getFileIcon = (fileName: string) => {
  if (isImageFile(fileName)) {
    return 'image'
  }
  const ext = fileName.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'py':
      return 'py'
    case 'js':
    case 'ts':
    case 'jsx':
    case 'tsx':
      return 'js'
    case 'json':
      return 'json'
    case 'html':
      return 'html'
    case 'css':
      return 'css'
    case 'md':
      return 'md'
    case 'sh':
      return 'sh'
    default:
      return 'default'
  }
}

const currentFiles = computed(() =>
  files.value.filter((f) => {
    const dir = f.path.substring(0, f.path.lastIndexOf('/')) || '/'
    return dir === currentPath.value
  })
)

const handleNewItem = () => {
  if (newItemName.value.trim()) {
    if (newItemType.value === 'file') {
      createFile(currentPath.value, newItemName.value.trim())
    } else {
      createDirectory(currentPath.value, newItemName.value.trim())
    }
    newItemName.value = ''
    showNewDialog.value = false
  }
}

const handleOpenFile = () => {
  fileInputRef.value?.click()
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  const selectedFiles = target.files
  if (selectedFiles) {
    Array.from(selectedFiles).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        createFile(currentPath.value, file.name, content || '')
      }
      if (isImageFile(file.name)) {
        reader.readAsDataURL(file)
      } else {
        reader.readAsText(file)
      }
    })
  }
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

const handleGoBack = () => {
  if (currentPath.value === '/') return
  const parentPath = currentPath.value.substring(0, currentPath.value.lastIndexOf('/')) || '/'
  setCurrentPath(parentPath)
}

const handleFileClick = (file: FileItem) => {
  if (file.type === 'directory') {
    setCurrentPath(file.path)
  } else {
    if (!showEditor.value) {
      pendingFile.value = file
    } else {
      openFile(file.id)
    }
  }
  showMenu.value = null
}

const handleEnableEditor = () => {
  if (pendingFile.value) {
    toggleComponent('showEditor')
    openFile(pendingFile.value.id)
    pendingFile.value = null
  }
}

const handleDelete = (file: FileItem) => {
  pendingDeleteFile.value = file
  showMenu.value = null
}

const confirmDelete = () => {
  if (pendingDeleteFile.value) {
    deleteFile(pendingDeleteFile.value.path)
    pendingDeleteFile.value = null
  }
}

const toggleMenu = (path: string) => {
  showMenu.value = showMenu.value === path ? null : path
}

const openNewFileDialog = () => {
  newItemType.value = 'file'
  showNewDialog.value = true
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') handleNewItem()
  if (e.key === 'Escape') showNewDialog.value = false
}
</script>

<template>
  <div class="h-full flex flex-col bg-transparent">
    <input
      ref="fileInputRef"
      type="file"
      multiple
      class="hidden"
      @change="handleFileSelect"
    />

    <!-- 空状态页面 -->
    <div v-if="files.length === 0" class="flex-1 flex flex-col">
      <div class="flex-1 flex flex-col items-center justify-center px-4">
        <div class="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1e293b] flex items-center justify-center mb-4">
          <FolderOpenIcon class="w-8 h-8 text-gray-500 dark:text-gray-400" />
        </div>
        <h3 class="text-sm font-medium text-gray-800 dark:text-gray-300 mb-2">暂无文件</h3>
        <p class="text-xs text-gray-500 dark:text-gray-500 mb-6 text-center">
          打开现有文件或新建文件开始工作
        </p>
        <div class="flex flex-col gap-2 w-full max-w-[200px]">
          <button
            @click="handleOpenFile"
            class="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-[#1e293b] dark:hover:bg-[#334155] dark:text-gray-300 text-sm rounded-lg transition-colors border border-gray-300 dark:border-[#334155]"
          >
            <Upload class="w-4 h-4" />
            打开文件
          </button>
          <button
            @click="openNewFileDialog"
            class="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
          >
            <FilePlus class="w-4 h-4" />
            新建文件
          </button>
        </div>
      </div>
    </div>

    <template v-else>
      <!-- 顶部操作栏 -->
      <div class="h-10 flex-shrink-0 flex items-center justify-between px-3 border-b border-gray-200 dark:border-[#334155]">
        <span class="text-sm font-medium text-gray-800 dark:text-gray-200">文件</span>
        <div class="flex gap-1">
          <button
            @click="handleOpenFile"
            class="p-1 hover:bg-gray-100 dark:hover:bg-[#334155] rounded transition-colors"
            title="打开文件"
          >
            <Upload class="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
          <button
            @click="openNewFileDialog"
            class="p-1 hover:bg-gray-100 dark:hover:bg-[#334155] rounded transition-colors"
            title="新建文件"
          >
            <Plus class="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
      </div>

      <!-- 文件列表 -->
      <div class="flex-1 overflow-y-auto min-h-0">
        <div class="px-2 py-1">
          <div
            v-if="currentFiles.length === 0"
            class="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-500"
          >
            <FolderOpenIcon class="w-8 h-8 mb-2 opacity-50" />
            <span class="text-xs">此文件夹为空</span>
          </div>
          <div
            v-for="file in currentFiles"
            :key="file.id"
            @click="handleFileClick(file)"
            :class="`group relative flex items-center gap-2 px-2 py-1.5 cursor-pointer transition-colors rounded ${
              openFiles.includes(file.id)
                ? 'bg-blue-100 dark:bg-[#3b82f630]'
                : 'hover:bg-gray-100 dark:hover:bg-[#1e293b]'
            }`"
          >
            <Folder v-if="file.type === 'directory'" class="w-4 h-4 text-yellow-500" />
            <FileText
              v-else
              :class="{
                'w-4 h-4 text-purple-500': getFileIcon(file.name) === 'image',
                'w-4 h-4 text-blue-500': getFileIcon(file.name) === 'py',
                'w-4 h-4 text-yellow-500': ['js', 'ts', 'jsx', 'tsx'].includes(getFileIcon(file.name)),
                'w-4 h-4 text-amber-600': getFileIcon(file.name) === 'json',
                'w-4 h-4 text-orange-500': getFileIcon(file.name) === 'html',
                'w-4 h-4 text-blue-400': getFileIcon(file.name) === 'css',
                'w-4 h-4 text-gray-400': ['md', 'default'].includes(getFileIcon(file.name)),
                'w-4 h-4 text-green-500': getFileIcon(file.name) === 'sh',
              }"
            />
            <span class="flex-1 text-sm text-gray-800 dark:text-gray-200 truncate">{{ file.name }}</span>
            <span v-if="file.type === 'file'" class="text-xs text-gray-500 dark:text-gray-500">{{ file.size }} B</span>
            <div class="relative">
              <button
                @click.stop="toggleMenu(file.path)"
                class="p-0.5 hover:bg-gray-100 dark:hover:bg-[#334155] rounded opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical class="w-3 h-3 text-gray-500 dark:text-gray-400" />
              </button>

              <div
                v-if="showMenu === file.path"
                class="absolute top-full right-0 mt-1 bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded shadow-lg z-20 min-w-[100px]"
              >
                <button
                  @click.stop="handleDelete(file)"
                  class="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-gray-100 dark:hover:bg-[#334155] flex items-center gap-2"
                >
                  <Trash2 class="w-3 h-3" />
                  删除
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div v-if="showNewDialog" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg p-4 w-[300px]">
        <h3 class="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">
          {{ newItemType === 'file' ? '新建文件' : '新建文件夹' }}
        </h3>
        <input
          type="text"
          v-model="newItemName"
          class="w-full bg-gray-50 dark:bg-[#0f172a] border border-gray-300 dark:border-[#334155] rounded px-3 py-2 text-sm text-gray-800 dark:text-white focus:outline-none focus:border-blue-500 mb-3"
          :placeholder="`输入${newItemType === 'file' ? '文件' : '文件夹'}名称`"
          autofocus
          @keydown="handleKeydown"
        />
        <div class="flex gap-2">
          <button
            @click="showNewDialog = false"
            class="flex-1 px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-700 dark:text-white text-sm rounded transition-colors"
          >
            取消
          </button>
          <button
            @click="handleNewItem"
            :disabled="!newItemName.trim()"
            :class="`flex-1 px-3 py-2 text-sm rounded transition-colors ${
              newItemName.trim()
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-200 text-gray-500 dark:bg-gray-600 dark:text-gray-400 cursor-not-allowed'
            }`"
          >
            创建
          </button>
        </div>
      </div>
    </div>

    <!-- 开启编辑器确认弹窗 -->
    <div v-if="pendingFile" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg p-5 w-[320px]">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
            <FileText class="w-5 h-5 text-blue-500" />
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-800 dark:text-gray-200">开启文件编辑器</h3>
            <p class="text-xs text-gray-600 dark:text-gray-400 mt-0.5">是否开启文件编辑器来打开此文件？</p>
          </div>
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-500 mb-4 px-1">
          文件「{{ pendingFile.name }}」需要在编辑器中打开，当前编辑器未开启。
        </p>
        <div class="flex gap-2">
          <button
            @click="pendingFile = null"
            class="flex-1 px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-700 dark:text-white text-sm rounded transition-colors"
          >
            取消
          </button>
          <button
            @click="handleEnableEditor"
            class="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
          >
            开启并打开
          </button>
        </div>
      </div>
    </div>

    <!-- 删除文件确认弹窗 -->
    <div v-if="pendingDeleteFile" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg p-5 w-[320px]">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
            <Trash2 class="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h3 class="text-sm font-medium text-gray-800 dark:text-gray-200">确认删除</h3>
            <p class="text-xs text-gray-600 dark:text-gray-400 mt-0.5">此操作不可撤销</p>
          </div>
        </div>
        <p class="text-xs text-gray-500 dark:text-gray-500 mb-4 px-1">
          确定要删除 {{ pendingDeleteFile.type === 'directory' ? '文件夹' : '文件' }}「{{
            pendingDeleteFile.name
          }}」吗？
        </p>
        <div class="flex gap-2">
          <button
            @click="pendingDeleteFile = null"
            class="flex-1 px-3 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 dark:bg-gray-600 dark:hover:bg-gray-700 dark:text-white text-sm rounded transition-colors"
          >
            取消
          </button>
          <button
            @click="confirmDelete"
            class="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
          >
            删除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
