<script setup lang="ts">
import { X, Clock, Tag, User, Calendar, Server, Network, Database, Container, Code, Zap, Lightbulb } from 'lucide-vue-next'
import type { Practice } from '../types/practice'
import type { Component } from 'vue'
import { computed } from 'vue'

const props = defineProps<{
  practice: Practice
  onClose: () => void
}>()

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'beginner':
      return 'bg-green-500/20 text-green-600 dark:bg-green-500/20 dark:text-green-400'
    case 'intermediate':
      return 'bg-yellow-500/20 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-400'
    case 'advanced':
      return 'bg-red-500/20 text-red-600 dark:bg-red-500/20 dark:text-red-400'
    default:
      return 'bg-gray-500/20 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400'
  }
}

const getDifficultyText = (difficulty: string) => {
  switch (difficulty) {
    case 'beginner':
      return '入门'
    case 'intermediate':
      return '进阶'
    case 'advanced':
      return '高级'
    default:
      return difficulty
  }
}

const getPracticeIcon = (p: Practice): { icon: Component; color: string } => {
  const title = p.title.toLowerCase()
  const tags = p.tags.map(t => t.toLowerCase())

  if (title.includes('ecs') || tags.includes('ecs') || title.includes('云服务器')) {
    return { icon: Server, color: 'text-orange-500 dark:text-orange-400' }
  }
  if (title.includes('vpc') || tags.includes('vpc') || title.includes('网络')) {
    return { icon: Network, color: 'text-cyan-500 dark:text-cyan-400' }
  }
  if (title.includes('obs') || tags.includes('obs') || title.includes('存储')) {
    return { icon: Database, color: 'text-blue-500 dark:text-blue-400' }
  }
  if (title.includes('docker') || title.includes('kubernetes') || tags.includes('docker') || tags.includes('kubernetes') || title.includes('容器')) {
    return { icon: Container, color: 'text-cyan-500 dark:text-cyan-400' }
  }
  if (title.includes('terraform') || tags.includes('iac') || title.includes('自动化')) {
    return { icon: Code, color: 'text-purple-500 dark:text-purple-400' }
  }
  if (title.includes('serverless') || title.includes('函数')) {
    return { icon: Zap, color: 'text-yellow-500 dark:text-yellow-400' }
  }
  return { icon: Lightbulb, color: 'text-green-500 dark:text-green-400' }
}

const practiceIcon = computed(() => getPracticeIcon(props.practice))
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- 顶部信息 -->
    <div class="flex-shrink-0 p-4 border-b border-gray-200 dark:border-[#334155]">
      <div class="flex items-start justify-between mb-3">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
            <component :is="practiceIcon.icon" class="w-5 h-5" :class="practiceIcon.color" />
          </div>
          <div>
            <h1 class="text-base font-semibold text-gray-800 dark:text-gray-200 mb-1">{{ props.practice.title }}</h1>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 text-xs rounded" :class="getDifficultyColor(props.practice.difficulty)">
                {{ getDifficultyText(props.practice.difficulty) }}
              </span>
              <span class="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-500">
                <Clock class="w-3 h-3" />
                {{ props.practice.duration }}
              </span>
            </div>
          </div>
        </div>

        <button
          class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-[#334155] transition-colors"
          title="关闭"
          @click="props.onClose"
        >
          <X class="w-4 h-4 text-gray-600 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400" />
        </button>
      </div>

      <!-- 标签 -->
      <div
        v-if="props.practice.tags.length > 0"
        class="flex flex-wrap gap-1.5"
      >
        <span
          v-for="(tag, index) in props.practice.tags"
          :key="index"
          class="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 dark:bg-[#334155] text-gray-700 dark:text-gray-300 text-xs rounded"
        >
          <Tag class="w-3 h-3" />
          {{ tag }}
        </span>
      </div>
    </div>

    <!-- 操作指南内容 -->
    <div class="flex-1 overflow-y-auto">
      <div v-if="props.practice.operationHtml" class="p-4">
        <div
          class="practice-html-content
                [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:text-gray-900 dark:[&_h1]:text-gray-100 [&_h1]:mt-6 [&_h1]:mb-3 [&_h1]:pb-2 [&_h1]:border-b [&_h1]:border-gray-200 dark:[&_h1]:border-[#334155]
                [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-gray-800 dark:[&_h2]:text-gray-200 [&_h2]:mt-5 [&_h2]:mb-2
                [&_h3]:text-sm [&_h3]:font-medium [&_h3]:text-gray-800 dark:[&_h3]:text-gray-200 [&_h3]:mt-4 [&_h3]:mb-2
                [&_h4]:text-sm [&_h4]:font-medium [&_h4]:text-gray-700 dark:[&_h4]:text-gray-300 [&_h4]:mt-3 [&_h4]:mb-1
                [&_p]:text-sm [&_p]:text-gray-700 dark:[&_p]:text-gray-300 [&_p]:my-2 [&_p]:leading-relaxed
                [&_strong]:font-semibold [&_strong]:text-gray-800 dark:[&_strong]:text-gray-200
                [&_em]:text-gray-700 dark:[&_em]:text-gray-300 [&_em]:italic
                [&_code]:text-xs [&_code]:text-pink-600 dark:[&_code]:text-pink-400 [&_code]:bg-gray-100 dark:[&_code]:bg-[#1e293b] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:font-mono
                [&_pre]:my-3 [&_pre]:p-3 [&_pre]:bg-gray-50 dark:[&_pre]:bg-[#0f172a] [&_pre]:border [&_pre]:border-gray-200 dark:[&_pre]:border-[#334155] [&_pre]:rounded-lg [&_pre]:overflow-x-auto
                [&_pre_code]:text-xs [&_pre_code]:text-gray-700 dark:[&_pre_code]:text-gray-300 [&_pre_code]:bg-transparent [&_pre_code]:px-0 [&_pre_code]:py-0
                [&_table]:w-full [&_table]:my-3 [&_table]:text-sm [&_table]:border-collapse
                [&_thead]:bg-gray-100 dark:[&_thead]:bg-[#1e293b]
                [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-medium [&_th]:text-gray-700 dark:[&_th]:text-gray-200 [&_th]:border [&_th]:border-gray-200 dark:[&_th]:border-[#334155]
                [&_td]:px-3 [&_td]:py-2 [&_td]:text-xs [&_td]:text-gray-700 dark:[&_td]:text-gray-300 [&_td]:border [&_td]:border-gray-200 dark:[&_td]:border-[#334155]
                [&_ul]:my-2 [&_ul]:pl-5 [&_ul]:list-disc
                [&_ol]:my-2 [&_ol]:pl-5 [&_ol]:list-decimal
                [&_li]:text-sm [&_li]:text-gray-700 dark:[&_li]:text-gray-300 [&_li]:my-1 [&_li]:leading-relaxed
                [&_blockquote]:my-3 [&_blockquote]:pl-4 [&_blockquote]:py-2 [&_blockquote]:border-l-4 [&_blockquote]:border-l-blue-500 [&_blockquote]:bg-blue-50 dark:[&_blockquote]:bg-blue-500/5 [&_blockquote]:rounded-r
                [&_blockquote_p]:text-sm [&_blockquote_p]:text-gray-700 dark:[&_blockquote_p]:text-gray-300 [&_blockquote_p]:italic
                [&_hr]:my-4 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-gray-200 dark:[&_hr]:border-[#334155]
                [&_a]:text-blue-600 dark:[&_a]:text-blue-400 [&_a]:no-underline [&_a]:hover:text-blue-500 dark:[&_a]:hover:text-blue-300 [&_a]:hover:underline
                [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded [&_img]:my-3
                [&_ol>li]:pl-1
                [&_ul>li]:pl-1"
          v-html="props.practice.operationHtml"
        />
      </div>
      <div v-else class="flex flex-col items-center justify-center py-12 text-gray-500 dark:text-gray-500">
        <p class="text-sm">暂无操作指南内容</p>
      </div>

      <!-- 作者信息和更新时间 -->
      <div class="px-4 pb-4 pt-2 border-t border-gray-200 dark:border-[#334155] flex items-center justify-between text-xs text-gray-500 dark:text-gray-500">
        <div class="flex items-center gap-1">
          <User class="w-3 h-3" />
          <span>{{ props.practice.author }}</span>
        </div>
        <div class="flex items-center gap-1">
          <Calendar class="w-3.5 h-3.5" />
          <span>{{ props.practice.createdAt }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
