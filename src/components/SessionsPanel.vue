<script setup lang="ts">
import { Plus, MessageSquare } from 'lucide-vue-next'
import { useSessionsStore } from '../store/sessionsStore'
import { storeToRefs } from 'pinia'
import SessionItem from './SessionItem.vue'

const sessionsStore = useSessionsStore()
const { sessions, currentSessionId } = storeToRefs(sessionsStore)
const { createSession, switchSession, deleteSession } = sessionsStore

const handleCreateSession = () => {
  createSession()
}
</script>

<template>
  <div class="h-full flex flex-col bg-transparent">
    <!-- 标题栏 -->
    <div class="h-12 flex items-center justify-between px-3 border-b border-gray-200 dark:border-[#334155]">
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium text-gray-800 dark:text-gray-200">会话</span>
        <span
          v-if="sessions.length > 0"
          class="text-xs px-1.5 py-0.5 bg-blue-500/20 text-blue-400 rounded"
        >
          {{ sessions.length }}
        </span>
      </div>
      <button
        class="flex items-center gap-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-xs transition-colors"
        @click="handleCreateSession"
      >
        <Plus class="w-4 h-4" />
        新建
      </button>
    </div>

    <!-- 会话列表 -->
    <div class="flex-1 overflow-y-auto py-2">
      <div
        v-if="sessions.length === 0"
        class="flex flex-col items-center justify-center h-full text-gray-500 px-4"
      >
        <div class="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4 dark:bg-[#1e293b]">
          <MessageSquare class="w-6 h-6 text-gray-500 dark:text-gray-400" />
        </div>
        <span class="text-sm font-medium text-gray-600 mb-1 dark:text-gray-300">暂无会话</span>
        <span class="text-xs text-gray-500 mb-4 text-center">
          创建一个新会话开始对话
        </span>
        <button
          class="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors"
          @click="handleCreateSession"
        >
          <Plus class="w-4 h-4" />
          创建会话
        </button>
      </div>
      <div v-else class="px-2 space-y-1">
        <SessionItem
          v-for="session in sessions"
          :key="session.id"
          :session="session"
          :is-active="currentSessionId === session.id"
          :on-select="() => switchSession(session.id)"
          :on-delete="() => deleteSession(session.id)"
        />
      </div>
    </div>
  </div>
</template>
