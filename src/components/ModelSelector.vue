<script setup lang="ts">
import { ref, computed } from 'vue'
import { ChevronDown, Sparkles, Check } from 'lucide-vue-next'
import { useSettingsStore } from '../store/settingsStore'
import { storeToRefs } from 'pinia'

const settingsStore = useSettingsStore()
const { currentModel, availableModels } = storeToRefs(settingsStore)
const { switchModel } = settingsStore

const isOpen = ref(false)

const currentModelInfo = computed(() =>
  availableModels.value.find((m) => m.id === currentModel.value)
)

const toggleOpen = () => {
  isOpen.value = !isOpen.value
}

const handleSelect = (modelId: string) => {
  switchModel(modelId)
  isOpen.value = false
}
</script>

<template>
  <div class="relative">
    <button
      class="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-[#1e293b] hover:bg-gray-200 dark:hover:bg-[#334155] rounded-lg transition-colors"
      @click="toggleOpen"
    >
      <Sparkles class="w-4 h-4 text-yellow-500" />
      <span class="text-sm text-gray-800 dark:text-gray-200">{{ currentModelInfo?.name || currentModel }}</span>
      <ChevronDown
        class="w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform"
        :class="{ 'rotate-180': isOpen }"
      />
    </button>

    <template v-if="isOpen">
      <div
        class="fixed inset-0 z-40"
        @click="isOpen = false"
      />
      <div class="absolute top-full left-0 mt-2 w-[200px] bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg shadow-lg z-50 overflow-hidden">
        <div class="px-3 py-2 border-b border-gray-200 dark:border-[#334155]">
          <span class="text-xs text-gray-500 dark:text-gray-400">选择模型</span>
        </div>
        <div class="max-h-[200px] overflow-y-auto">
          <button
            v-for="model in availableModels"
            :key="model.id"
            class="w-full flex items-center justify-between px-3 py-2 text-left transition-colors"
            :class="currentModel === model.id
              ? 'bg-blue-50 dark:bg-[#3b82f630]'
              : 'hover:bg-gray-50 dark:hover:bg-[#334155]'"
            @click="handleSelect(model.id)"
          >
            <div>
              <div class="text-sm text-gray-800 dark:text-gray-200">{{ model.name }}</div>
              <div class="text-xs text-gray-500">{{ model.provider }}</div>
            </div>
            <Check
              v-if="currentModel === model.id"
              class="w-4 h-4 text-blue-500"
            />
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
