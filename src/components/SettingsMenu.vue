<script setup lang="ts">
import { Settings, X } from 'lucide-vue-next'
import { useSettingsStore } from '../store/settingsStore'
import { storeToRefs } from 'pinia'

const props = defineProps<{
  onClose: () => void
}>()

const settingsStore = useSettingsStore()
const { showEditor, showExplorer } = storeToRefs(settingsStore)
const { toggleComponent } = settingsStore

const components = [
  { key: 'showExplorer' as const, label: '资源管理器', disabled: false },
  { key: 'showEditor' as const, label: '文件编辑器', disabled: false },
]

const handleSave = () => {
  props.onClose()
}

const handleCancel = () => {
  props.onClose()
}

const isComponentEnabled = (key: 'showExplorer' | 'showEditor') => {
  return settingsStore[key]
}
</script>

<template>
  <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-[#1e293b] border border-[#334155] rounded-lg w-[400px] max-h-[80vh] overflow-hidden">
      <div class="flex items-center justify-between px-4 py-3 border-b border-[#334155]">
        <div class="flex items-center gap-2">
          <Settings class="w-5 h-5 text-blue-500" />
          <h2 class="text-sm font-medium text-gray-200">设置</h2>
        </div>
        <button
          class="p-1 hover:bg-[#334155] rounded transition-colors"
          @click="props.onClose"
        >
          <X class="w-4 h-4 text-gray-400" />
        </button>
      </div>

      <div class="p-4 overflow-y-auto">
        <div>
          <h3 class="text-xs font-medium text-gray-400 mb-3">启用的组件</h3>
          <div class="space-y-2">
            <label
              v-for="comp in components"
              :key="comp.key"
              class="flex items-center justify-between p-2 rounded cursor-pointer transition-colors"
              :class="comp.disabled
                ? 'bg-[#0f172a] opacity-60 cursor-not-allowed'
                : 'bg-[#0f172a] hover:bg-[#1a1a2e]'"
            >
              <span class="text-sm text-gray-200">{{ comp.label }}</span>
              <button
                type="button"
                :disabled="comp.disabled"
                class="w-10 h-6 rounded-full transition-colors relative"
                :class="[
                  isComponentEnabled(comp.key) ? 'bg-blue-600' : 'bg-gray-600',
                  comp.disabled ? 'opacity-50' : ''
                ]"
                @click="!comp.disabled && toggleComponent(comp.key)"
              >
                <div
                  class="absolute top-1 w-4 h-4 bg-white rounded-full transition-transform"
                  :class="isComponentEnabled(comp.key) ? 'left-5' : 'left-1'"
                />
              </button>
            </label>
          </div>
        </div>
      </div>

      <div class="px-4 py-3 border-t border-[#334155] flex gap-2">
        <button
          class="flex-1 py-2 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded transition-colors"
          @click="handleCancel"
        >
          取消
        </button>
        <button
          class="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
          @click="handleSave"
        >
          保存
        </button>
      </div>
    </div>
  </div>
</template>
