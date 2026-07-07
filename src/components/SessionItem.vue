<script setup lang="ts">
import { ref } from 'vue'
import { Trash2, Edit2, MessageSquare, MoreHorizontal, Check, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-vue-next'
import { useSessionsStore } from '../store/sessionsStore'
import type { Session } from '../store/sessionsStore'

const props = defineProps<{
  session: Session
  isActive: boolean
  onSelect: () => void
  onDelete: () => void
}>()

const sessionsStore = useSessionsStore()
const { updateSession } = sessionsStore

const showMenu = ref(false)
const isEditing = ref(false)
const editName = ref(props.session.name)
const showDeleteConfirm = ref(false)

const getStatusIcon = () => {
  switch (props.session.status) {
    case 'running':
      return 'running'
    case 'completed':
      return 'completed'
    default:
      return null
  }
}

const formatUpdateTime = () => {
  const updated = new Date(props.session.updatedAt)
  const now = new Date()
  const diffMs = now.getTime() - updated.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)

  if (diffMins < 1) return '刚刚'
  if (diffMins < 60) return `${diffMins}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`

  return `${updated.getMonth() + 1}/${updated.getDate()}`
}

const handleSaveEdit = () => {
  if (editName.value.trim()) {
    updateSession(props.session.id, { name: editName.value.trim() })
  }
  isEditing.value = false
}

const handleCardClick = () => {
  if (!isEditing.value) {
    props.onSelect()
  }
}

const startEditing = () => {
  isEditing.value = true
  showMenu.value = false
}

const cancelEditing = () => {
  isEditing.value = false
  editName.value = props.session.name
}

const confirmDelete = () => {
  props.onDelete()
  showDeleteConfirm.value = false
}

const onEditKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') handleSaveEdit()
  if (e.key === 'Escape') isEditing.value = false
}
</script>

<template>
  <div
    class="group relative p-3 rounded-lg cursor-pointer transition-all duration-200"
    :class="isActive
      ? 'bg-blue-500/10 ring-1 ring-blue-500/50'
      : 'bg-gray-50 hover:bg-gray-100 dark:bg-[#1e293b] dark:hover:bg-[#2d3748]'"
    @click="handleCardClick"
  >
    <!-- 顶部：图标 + 名称 + 菜单 -->
    <div class="flex items-center gap-2">
      <!-- 状态图标 -->
      <Loader2 v-if="getStatusIcon() === 'running'" class="w-3 h-3 text-blue-500 animate-spin" />
      <CheckCircle2 v-else-if="getStatusIcon() === 'completed'" class="w-3 h-3 text-green-500" />
      <MessageSquare
        v-else
        class="w-4 h-4"
        :class="isActive ? 'text-blue-400' : 'text-gray-500 dark:text-gray-400'"
      />

      <div v-if="isEditing" class="flex-1 flex items-center gap-1">
        <input
          type="text"
          v-model="editName"
          class="flex-1 bg-white border border-gray-200 rounded px-2 py-1 text-sm text-gray-800 focus:outline-none focus:border-blue-500 dark:bg-[#0f172a] dark:border-[#334155] dark:text-white"
          @keydown="onEditKeyDown"
          @click.stop
        />
        <button
          class="p-1 rounded hover:bg-gray-200 dark:hover:bg-[#334155]"
          @click.stop="handleSaveEdit"
        >
          <Check class="w-4 h-4 text-green-500" />
        </button>
        <button
          class="p-1 rounded hover:bg-gray-200 dark:hover:bg-[#334155]"
          @click.stop="cancelEditing"
        >
          <X class="w-4 h-4 text-gray-500 dark:text-gray-400" />
        </button>
      </div>
      <span v-else class="text-sm font-medium text-gray-800 truncate flex-1 dark:text-gray-200">
        {{ props.session.name }}
      </span>

      <!-- 菜单按钮 -->
      <div v-if="!isEditing" class="relative">
        <button
          class="p-1 rounded hover:bg-gray-200 opacity-0 group-hover:opacity-100 transition-opacity dark:hover:bg-[#334155]"
          @click.stop="showMenu = !showMenu"
        >
          <MoreHorizontal class="w-4 h-4 text-gray-500 dark:text-gray-400" />
        </button>

        <template v-if="showMenu">
          <div
            class="fixed inset-0 z-40"
            @click.stop="showMenu = false"
          />
          <div class="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 min-w-[120px] overflow-hidden dark:bg-[#1e293b] dark:border-[#334155]">
            <button
              class="w-full px-3 py-2 text-left text-sm text-gray-600 hover:bg-gray-100 flex items-center gap-2 dark:text-gray-300 dark:hover:bg-[#334155]"
              @click.stop="startEditing"
            >
              <Edit2 class="w-4 h-4" />
              重命名
            </button>
            <div class="border-t border-gray-200 dark:border-[#334155]" />
            <button
              class="w-full px-3 py-2 text-left text-sm text-red-500 hover:bg-gray-100 flex items-center gap-2 dark:text-red-400 dark:hover:bg-[#334155]"
              @click.stop="showDeleteConfirm = true; showMenu = false"
            >
              <Trash2 class="w-4 h-4" />
              删除
            </button>
          </div>
        </template>
      </div>
    </div>

    <!-- 底部：更新时间 -->
    <div v-if="!isEditing" class="mt-2 text-xs text-gray-500">
      {{ formatUpdateTime() }}
    </div>

    <!-- 活跃指示条 -->
    <div v-if="isActive" class="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500 rounded-r" />

    <!-- 删除确认弹框 -->
    <div
      v-if="showDeleteConfirm"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click="showDeleteConfirm = false"
    >
      <div
        class="bg-white border border-gray-200 rounded-lg w-[320px] p-4 dark:bg-[#1e293b] dark:border-[#334155]"
        @click.stop
      >
        <div class="flex items-center gap-2 mb-3">
          <AlertCircle class="w-5 h-5 text-red-500" />
          <span class="text-sm font-medium text-gray-800 dark:text-gray-200">确认删除会话?</span>
        </div>
        <p class="text-xs text-gray-500 mb-4 dark:text-gray-400">
          删除后将无法恢复该会话及其内容，是否继续?
        </p>
        <div class="flex gap-2">
          <button
            class="flex-1 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm rounded transition-colors dark:bg-gray-600 dark:hover:bg-gray-700 dark:text-white"
            @click="showDeleteConfirm = false"
          >
            取消
          </button>
          <button
            class="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
            @click="confirmDelete"
          >
            删除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
