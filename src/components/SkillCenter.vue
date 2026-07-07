<script setup lang="ts">
import { ref, computed } from 'vue'
import { Zap, Search, X, Download, Trash2, Loader2, AlertCircle, ExternalLink } from 'lucide-vue-next'
import { useExtendsStore } from '../store/extendsStore'
import { storeToRefs } from 'pinia'
import type { Extension } from '../store/extendsStore'

interface Props {
  onSkillSelect?: (skill: Extension) => void
}

const props = defineProps<Props>()

const store = useExtendsStore()
const { skills } = storeToRefs(store)
const { installSkill, uninstallSkill } = store

const searchTerm = ref('')
const filterInstalled = ref(false)
const uninstallConfirm = ref<string | null>(null)
const installingId = ref<string | null>(null)
const selectedSkill = ref<Extension | null>(null)

const filteredSkills = computed(() => {
  return skills.value.filter((skill) => {
    const matchesSearch = skill.name.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
                         skill.description.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
                         skill.category.toLowerCase().includes(searchTerm.value.toLowerCase())
    const matchesInstalled = filterInstalled.value ? skill.installed : true
    return matchesSearch && matchesInstalled
  })
})

const installedCount = computed(() => skills.value.filter(s => s.installed).length)

const handleInstall = (skill: Extension) => {
  installingId.value = skill.id
  setTimeout(() => {
    installSkill(skill.id)
    installingId.value = null
  }, 1500)
}

const handleUninstall = (skill: Extension) => {
  uninstallConfirm.value = skill.id
}

const confirmUninstall = () => {
  if (uninstallConfirm.value) {
    uninstallSkill(uninstallConfirm.value)
    uninstallConfirm.value = null
  }
}

const handleSkillClick = (skill: Extension) => {
  props.onSkillSelect?.(skill)
}
</script>

<template>
  <div class="h-full flex flex-col bg-white dark:bg-[#0f172a]">
    <div class="px-3 py-2 border-b border-gray-200 dark:border-[#334155]">
      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          v-model="searchTerm"
          placeholder="搜索技能..."
          class="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-500 dark:bg-[#1e293b] dark:border-[#334155] dark:text-gray-200 dark:placeholder:text-gray-500"
        />
        <button
          v-if="searchTerm"
          @click="searchTerm = ''"
          class="absolute right-3 top-1/2 -translate-y-1/2"
        >
          <X class="w-4 h-4 text-gray-500" />
        </button>
      </div>

      <div class="flex items-center justify-between mt-2">
        <label class="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            v-model="filterInstalled"
            class="rounded border-gray-300 bg-white text-blue-500 focus:ring-blue-500 dark:border-[#334155] dark:bg-[#1e293b]"
          />
          <span class="text-xs text-gray-600 dark:text-gray-400">仅显示已安装</span>
        </label>
        <span class="text-xs text-gray-500">
          {{ installedCount }}/{{ skills.length }}
        </span>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto p-2">
      <div v-if="filteredSkills.length > 0" class="space-y-2">
        <div
          v-for="skill in filteredSkills"
          :key="skill.id"
          :class="[
            'p-3 rounded-lg border transition-all cursor-pointer hover:border-blue-500/30',
            skill.installed
              ? 'bg-gray-50 border-green-500/50 dark:bg-[#1e293b] dark:border-green-500/50'
              : 'bg-white border-gray-200 dark:bg-[#1a1a2e] dark:border-[#334155]'
          ]"
          @click="handleSkillClick(skill)"
        >
          <div class="flex items-center gap-2 mb-1.5">
            <Zap class="w-4 h-4 text-yellow-500" />
            <h3 class="text-sm font-medium text-gray-800 dark:text-gray-200 flex-1 truncate">{{ skill.name }}</h3>
          </div>

          <p class="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">{{ skill.description }}</p>

          <div class="flex items-center justify-between">
            <span
              :class="[
                'px-1.5 py-0.5 text-xs rounded',
                skill.installed
                  ? 'bg-green-500/20 text-green-600 dark:bg-green-500/20 dark:text-green-400'
                  : 'bg-gray-200 text-gray-600 dark:bg-gray-600/20 dark:text-gray-400'
              ]"
            >
              {{ skill.installed ? '已安装' : '未安装' }}
            </span>

            <div v-if="installingId === skill.id" class="flex items-center gap-1.5 text-xs text-blue-500">
              <Loader2 class="w-3 h-3 animate-spin" />
              <span>安装中</span>
            </div>
            <button
              v-else-if="skill.installed"
              @click.stop="handleUninstall(skill)"
              class="flex items-center gap-1 px-2 py-0.5 text-xs text-red-600 hover:text-red-700 bg-red-500/10 hover:bg-red-500/20 rounded transition-colors dark:text-red-400 dark:hover:text-red-300"
            >
              <Trash2 class="w-3 h-3" />
              卸载
            </button>
            <button
              v-else
              @click.stop="handleInstall(skill)"
              class="flex items-center gap-1 px-2 py-0.5 text-xs text-blue-600 hover:text-blue-700 bg-blue-500/10 hover:bg-blue-500/20 rounded transition-colors dark:text-blue-400 dark:hover:text-blue-300"
            >
              <Download class="w-3 h-3" />
              安装
            </button>
          </div>

          <div
            v-if="uninstallConfirm === skill.id"
            class="mt-2 p-2 bg-red-500/10 border border-red-500/30 rounded-lg"
            @click.stop
          >
            <div class="flex items-center gap-1.5 mb-1.5">
              <AlertCircle class="w-3.5 h-3.5 text-red-500" />
              <span class="text-xs text-red-600 dark:text-red-400">确认卸载?</span>
            </div>
            <p class="text-xs text-gray-600 dark:text-gray-400 mb-2">
              卸载后将无法使用此技能，是否继续?
            </p>
            <div class="flex gap-2">
              <button
                @click.stop="uninstallConfirm = null"
                class="flex-1 py-1 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded transition-colors dark:bg-gray-600 dark:hover:bg-gray-700"
              >
                取消
              </button>
              <button
                @click.stop="confirmUninstall()"
                class="flex-1 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded transition-colors"
              >
                卸载
              </button>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="flex flex-col items-center justify-center py-8 text-gray-500">
        <Search class="w-6 h-6 mb-2" />
        <span class="text-xs">未找到匹配的技能</span>
      </div>
    </div>
  </div>
</template>
