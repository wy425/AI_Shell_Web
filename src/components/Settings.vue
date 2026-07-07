<script setup lang="ts">
import { X, Sun, Moon, Settings as SettingsIcon } from 'lucide-vue-next'
import { useSettingsStore } from '../store/settingsStore'
import { storeToRefs } from 'pinia'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const settingsStore = useSettingsStore()
const { theme } = storeToRefs(settingsStore)
const { updateSetting } = settingsStore

const handleThemeChange = (newTheme: 'dark' | 'light') => {
  updateSetting('theme', newTheme)
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
    <div class="w-[480px] max-w-[90vw] rounded-xl shadow-2xl overflow-hidden bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155]">
      <div class="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-[#334155]">
        <div class="flex items-center gap-2">
          <SettingsIcon class="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span class="text-base font-semibold text-gray-800 dark:text-gray-200">
            设置
          </span>
        </div>
        <button
          class="p-1.5 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-[#334155]"
          @click="emit('close')"
        >
          <X class="w-4 h-4 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200" />
        </button>
      </div>

      <div class="p-5 space-y-5">
        <div>
          <h3 class="text-sm font-medium mb-3 text-gray-800 dark:text-gray-200">
            主题设置
          </h3>
          <div class="grid grid-cols-2 gap-3">
            <button
              class="flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all"
              :class="theme === 'light'
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-gray-200 dark:border-[#334155] hover:border-gray-300 dark:hover:border-[#475569] bg-gray-50 dark:bg-[#0f172a]'"
              @click="handleThemeChange('light')"
            >
              <Sun
                class="w-6 h-6"
                :class="theme === 'light' ? 'text-yellow-500' : 'text-yellow-500 dark:text-yellow-400'"
              />
              <span
                class="text-sm font-medium"
                :class="theme === 'light' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'"
              >
                浅色模式
              </span>
            </button>

            <button
              class="flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all"
              :class="theme === 'dark'
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-gray-200 hover:border-gray-300 bg-gray-50'"
              @click="handleThemeChange('dark')"
            >
              <Moon
                class="w-6 h-6"
                :class="theme === 'dark' ? 'text-blue-400' : 'text-indigo-500'"
              />
              <span
                class="text-sm font-medium"
                :class="theme === 'dark' ? 'text-blue-400' : 'text-gray-700'"
              >
                深色模式
              </span>
            </button>
          </div>
        </div>

        <div class="pt-4 border-t border-gray-200 dark:border-[#334155]">
          <div class="text-xs text-gray-500 dark:text-gray-400">
            选择您喜欢的主题模式，设置会自动保存
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
