<script setup lang="ts">
import { HelpCircle, X, BookOpen, MessageSquare } from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const handleLinkClick = (url: string) => {
  window.open(url, '_blank')
  emit('close')
}
</script>

<template>
  <div
    class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    @click="emit('close')"
  >
    <div
      class="bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg w-[300px] overflow-hidden"
      @click.stop
    >
      <div class="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-[#334155]">
        <div class="flex items-center gap-2">
          <HelpCircle class="w-5 h-5 text-blue-500" />
          <h2 class="text-sm font-medium text-gray-800 dark:text-gray-200">帮助中心</h2>
        </div>
        <button
          class="p-1 hover:bg-gray-100 dark:hover:bg-[#334155] rounded transition-colors"
          @click="emit('close')"
        >
          <X class="w-4 h-4 text-gray-500 dark:text-gray-400" />
        </button>
      </div>

      <div class="py-2">
        <button
          class="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-[#334155] transition-colors text-left"
          @click="handleLinkClick('https://support.huaweicloud.com/devg-hdspace/zh-cn_topic_0000002466610314.html')"
        >
          <BookOpen class="w-4 h-4 text-blue-400" />
          <div>
            <div class="text-sm text-gray-800 dark:text-gray-200">操作指导</div>
            <div class="text-xs text-gray-500">查看详细使用文档</div>
          </div>
        </button>

        <div class="border-t border-gray-200 dark:border-[#334155]" />

        <button
          class="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-[#334155] transition-colors text-left"
          @click="handleLinkClick('https://bbs.huaweicloud.com/suggestion')"
        >
          <MessageSquare class="w-4 h-4 text-purple-400" />
          <div>
            <div class="text-sm text-gray-800 dark:text-gray-200">问题反馈</div>
            <div class="text-xs text-gray-500">提交建议或报告问题</div>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>
