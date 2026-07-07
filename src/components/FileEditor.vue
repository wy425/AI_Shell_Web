<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { VueMonacoEditor } from '@guolao/vue-monaco-editor'
import { Save, X, Eye, Edit3, FileText, Image, Globe } from 'lucide-vue-next'
import { useFilesStore } from '../store/filesStore'
import { useSettingsStore } from '../store/settingsStore'
import { storeToRefs } from 'pinia'

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'bmp']

const isImageFile = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase()
  return IMAGE_EXTENSIONS.includes(ext || '')
}

const isHtmlFile = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase()
  return ext === 'html' || ext === 'htm'
}

const getLanguage = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase()
  switch (ext) {
    case 'py':
      return 'python'
    case 'js':
      return 'javascript'
    case 'ts':
      return 'typescript'
    case 'tsx':
      return 'typescript'
    case 'jsx':
      return 'javascript'
    case 'html':
      return 'html'
    case 'css':
      return 'css'
    case 'json':
      return 'json'
    case 'md':
      return 'markdown'
    case 'sql':
      return 'sql'
    case 'sh':
      return 'shell'
    default:
      return 'plaintext'
  }
}

interface FileEditorState {
  mode: 'read' | 'edit' | 'preview'
  content: string
  hasChanges: boolean
}

const filesStore = useFilesStore()
const { files, openFiles, activeFileId } = storeToRefs(filesStore)
const { setActiveFile, closeFile, updateFileContent } = filesStore

const settingsStore = useSettingsStore()
const { theme } = storeToRefs(settingsStore)

const editorStates = ref<Record<string, FileEditorState>>({})

const activeFile = computed(() => files.value.find((f) => f.id === activeFileId.value))

const getEditorState = (fileId: string): FileEditorState => {
  const file = files.value.find((f) => f.id === fileId)
  if (!editorStates.value[fileId] && file?.content !== undefined) {
    const defaultMode = isHtmlFile(file.name) ? 'preview' : 'read'
    return {
      mode: defaultMode,
      content: file.content,
      hasChanges: false,
    }
  }
  return editorStates.value[fileId] || { mode: 'read', content: '', hasChanges: false }
}

const updateEditorState = (fileId: string, updates: Partial<FileEditorState>) => {
  editorStates.value = {
    ...editorStates.value,
    [fileId]: {
      ...editorStates.value[fileId],
      ...updates,
    },
  }
}

watch([openFiles, files, editorStates], () => {
  openFiles.value.forEach((fileId) => {
    const file = files.value.find((f) => f.id === fileId)
    if (file?.content !== undefined) {
      if (!editorStates.value[fileId] || editorStates.value[fileId].content !== file.content) {
        updateEditorState(fileId, {
          content: file.content,
          hasChanges: false,
          mode: 'read',
        })
      }
    }
  })
})

const handleEditorMount = (editor: any) => {
  editor.focus()
}

const handleSave = (fileId: string) => {
  const file = files.value.find((f) => f.id === fileId)
  const state = getEditorState(fileId)
  if (file && state.hasChanges) {
    updateFileContent(file.path, state.content)
    updateEditorState(fileId, { hasChanges: false, mode: 'read' })
  }
}

const handleCancel = (fileId: string) => {
  const file = files.value.find((f) => f.id === fileId)
  if (file?.content !== undefined) {
    updateEditorState(fileId, { content: file.content, hasChanges: false, mode: 'read' })
  }
}

const handleChange = (fileId: string, value: string | undefined) => {
  if (value !== undefined) {
    updateEditorState(fileId, { content: value, hasChanges: true })
  }
}

const handleCloseTab = (fileId: string) => {
  closeFile(fileId)
}

const handleTabClick = (fileId: string) => {
  setActiveFile(fileId)
}

const openFileItems = computed(() =>
  openFiles.value
    .map((id) => files.value.find((f) => f.id === id))
    .filter(Boolean)
)

const currentState = computed(() =>
  activeFile.value
    ? getEditorState(activeFile.value.id)
    : { mode: 'read' as const, content: '', hasChanges: false }
)

const isImage = computed(() => (activeFile.value ? isImageFile(activeFile.value.name) : false))
</script>

<template>
  <div v-if="openFileItems.length === 0" class="h-full flex flex-col bg-white dark:bg-[#1a1a2e]">
    <div class="h-10 flex items-center px-3 border-b border-gray-200 dark:border-[#334155]">
      <span class="text-sm text-gray-600 dark:text-gray-400">未选择文件</span>
    </div>
    <div class="flex-1 flex items-center justify-center text-gray-500">
      <div class="text-center">
        <FileText class="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>选择文件进行编辑</p>
      </div>
    </div>
  </div>

  <div v-else class="h-full flex flex-col bg-white dark:bg-[#1a1a2e]">
    <div class="flex-shrink-0 flex border-b border-gray-200 dark:border-[#334155]">
      <div class="flex-1 flex overflow-x-auto">
        <div
          v-for="file in openFileItems"
          :key="file?.id"
          @click="file && handleTabClick(file.id)"
          :class="`group flex items-center gap-1 px-3 py-2 cursor-pointer transition-colors border-r border-gray-200 dark:border-[#334155] min-w-[120px] ${
            file?.id === activeFileId
              ? 'bg-white dark:bg-[#1a1a2e] text-gray-800 dark:text-gray-200'
              : 'bg-gray-50 dark:bg-[#16213e] text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1e293b]'
          }`"
        >
          <Image v-if="file && isImageFile(file.name)" class="w-3 h-3 text-purple-400" />
          <Globe v-else-if="file && isHtmlFile(file.name)" class="w-3 h-3 text-green-400" />
          <FileText v-else-if="file" class="w-3 h-3" />
          <span class="flex-1 text-xs truncate">
            {{ file?.name }}
            <span v-if="file && getEditorState(file.id)?.hasChanges" class="text-amber-400 ml-1">*</span>
          </span>
          <button
            @click.stop="file && handleCloseTab(file.id)"
            class="p-0.5 hover:bg-gray-200 dark:hover:bg-[#334155] rounded opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X class="w-3 h-3" />
          </button>
        </div>
      </div>

      <div
        v-if="activeFile && !isImage"
        class="flex items-center gap-1 px-2 border-l border-gray-200 dark:border-[#334155] bg-gray-50 dark:bg-[#16213e]"
      >
        <template v-if="isHtmlFile(activeFile.name) && currentState.mode === 'preview'">
          <button
            @click="updateEditorState(activeFile.id, { mode: 'read' })"
            class="flex items-center gap-1 px-2 py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded transition-colors"
          >
            <Eye class="w-3 h-3" />
            代码
          </button>
          <button
            @click="updateEditorState(activeFile.id, { mode: 'edit' })"
            class="flex items-center gap-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors"
          >
            <Edit3 class="w-3 h-3" />
            编辑
          </button>
        </template>
        <template v-else-if="currentState.mode === 'read'">
          <button
            v-if="isHtmlFile(activeFile.name)"
            @click="updateEditorState(activeFile.id, { mode: 'preview' })"
            class="flex items-center gap-1 px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors"
          >
            <Globe class="w-3 h-3" />
            预览
          </button>
          <button
            @click="updateEditorState(activeFile.id, { mode: 'edit' })"
            class="flex items-center gap-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors"
          >
            <Edit3 class="w-3 h-3" />
            编辑
          </button>
        </template>
        <template v-else>
          <button
            v-if="isHtmlFile(activeFile.name)"
            @click="updateEditorState(activeFile.id, { mode: 'preview' })"
            class="flex items-center gap-1 px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors"
          >
            <Globe class="w-3 h-3" />
            预览
          </button>
          <button
            @click="handleSave(activeFile.id)"
            :disabled="!currentState.hasChanges"
            :class="`flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors ${
              currentState.hasChanges
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`"
          >
            <Save class="w-3 h-3" />
            保存
          </button>
          <button
            @click="handleCancel(activeFile.id)"
            class="flex items-center gap-1 px-2 py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded transition-colors"
          >
            <X class="w-3 h-3" />
            取消
          </button>
          <button
            @click="updateEditorState(activeFile.id, { mode: 'read' })"
            class="flex items-center gap-1 px-2 py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded transition-colors"
          >
            <Eye class="w-3 h-3" />
            只读
          </button>
        </template>
      </div>
    </div>

    <div class="flex-1 relative overflow-hidden">
      <div
        v-if="isImage && activeFile"
        class="w-full h-full flex items-center justify-center p-4 bg-gray-50 dark:bg-[#0f172a]"
      >
        <img
          :src="currentState.content"
          :alt="activeFile.name"
          class="max-w-full max-h-full object-contain rounded"
        />
      </div>
      <iframe
        v-else-if="activeFile && isHtmlFile(activeFile.name) && currentState.mode === 'preview'"
        :srcdoc="currentState.content"
        :title="activeFile.name"
        class="w-full h-full border-0 bg-white"
        sandbox="allow-scripts"
      />
      <pre
        v-else-if="activeFile && currentState.mode === 'read'"
        class="absolute inset-0 p-4 overflow-auto text-sm font-mono text-gray-800 dark:text-gray-300 whitespace-pre-wrap"
      >{{ currentState.content }}</pre>
      <VueMonacoEditor
        v-else-if="activeFile"
        height="100%"
        :language="getLanguage(activeFile.name)"
        :value="currentState.content"
        @change="(value: string | undefined) => handleChange(activeFile!.id, value)"
        @mount="handleEditorMount"
        :theme="theme === 'dark' ? 'vs-dark' : 'vs'"
        :options="{
          fontSize: 14,
          fontFamily: 'JetBrains Mono, monospace',
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 4,
          insertSpaces: true,
          wordWrap: 'on',
          lineNumbers: 'on',
          renderLineHighlight: 'line',
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          padding: { top: 16, bottom: 16 },
        }"
      />
    </div>

    <div
      v-if="activeFile && currentState.hasChanges"
      class="flex-shrink-0 h-6 bg-amber-100 dark:bg-amber-900/30 flex items-center px-3 border-t border-amber-200 dark:border-amber-700/50"
    >
      <span class="text-xs text-amber-700 dark:text-amber-400">未保存的更改</span>
    </div>
  </div>
</template>
