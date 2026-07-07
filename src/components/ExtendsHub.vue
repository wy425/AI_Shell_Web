<script setup lang="ts">
import { ref, computed } from 'vue'
import { Plug, Zap, Search, X, Download, Trash2, Loader2, AlertCircle, Package } from 'lucide-vue-next'
import { useExtendsStore } from '../store/extendsStore'
import { storeToRefs } from 'pinia'
import type { Extension } from '../store/extendsStore'

interface Props {
  onSkillSelect?: (skill: Extension) => void
}

const props = defineProps<Props>()

const store = useExtendsStore()
const { skills, mcps } = storeToRefs(store)
const { installSkill, uninstallSkill } = store

const activeTab = ref<'skills' | 'mcp' | 'plugins'>('skills')
const contentRef = ref<HTMLDivElement | null>(null)

const handleTabChange = (tab: 'skills' | 'mcp' | 'plugins') => {
  activeTab.value = tab
  if (contentRef.value) {
    contentRef.value.scrollTop = 0
  }
}

const searchTerm = ref('')
const filterInstalled = ref(true)
const uninstallConfirm = ref<string | null>(null)
const installingId = ref<string | null>(null)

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
  if (props.onSkillSelect) {
    props.onSkillSelect(skill)
  }
}
</script>

<template>
  <div class="h-full flex flex-col bg-white dark:bg-[#0f172a]">
    <div class="flex border-b border-gray-200 dark:border-[#334155]">
      <button
        @click="handleTabChange('skills')"
        :class="[
          'flex-1 py-2 text-sm transition-colors relative',
          activeTab === 'skills' ? 'text-blue-500' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
        ]"
      >
        技能
        <div v-if="activeTab === 'skills'" class="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />
      </button>
      <button
        @click="handleTabChange('mcp')"
        :class="[
          'flex-1 py-2 text-sm transition-colors relative',
          activeTab === 'mcp' ? 'text-purple-500 dark:text-purple-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
        ]"
      >
        MCP服务
        <div v-if="activeTab === 'mcp'" class="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-400" />
      </button>
      <button
        @click="handleTabChange('plugins')"
        :class="[
          'flex-1 py-2 text-sm transition-colors relative',
          activeTab === 'plugins' ? 'text-orange-500 dark:text-orange-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
        ]"
      >
        插件
        <div v-if="activeTab === 'plugins'" class="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-400" />
      </button>
    </div>

    <div v-if="activeTab === 'skills'" class="p-3 border-b border-gray-200 dark:border-[#334155]">
      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          v-model="searchTerm"
          placeholder="搜索技能..."
          class="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-[#1e293b] border border-gray-200 dark:border-[#334155] rounded-lg text-sm text-gray-800 dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-blue-500"
        />
        <button
          v-if="searchTerm"
          @click="searchTerm = ''"
          class="absolute right-3 top-1/2 -translate-y-1/2"
        >
          <X class="w-4 h-4 text-gray-400" />
        </button>
      </div>

      <div class="flex items-center justify-between mt-3">
        <label class="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            v-model="filterInstalled"
            class="rounded border-gray-300 dark:border-[#334155] bg-white dark:bg-[#1e293b] text-blue-500 focus:ring-blue-500"
          />
          <span class="text-xs text-gray-600 dark:text-gray-400">仅显示已安装</span>
        </label>
        <span class="text-xs text-gray-500">
          {{ installedCount }}/{{ skills.length }} 个技能已安装
        </span>
      </div>
    </div>

    <div ref="contentRef" class="flex-1 overflow-y-auto p-3">
      <template v-if="activeTab === 'skills'">
        <div v-if="filteredSkills.length > 0" class="grid grid-cols-1 gap-3">
          <div
            v-for="skill in filteredSkills"
            :key="skill.id"
            :class="[
              'p-4 rounded-lg border transition-all cursor-pointer hover:border-blue-500/30',
              skill.installed
                ? 'bg-gray-50 dark:bg-[#1e293b] border-green-500/50'
                : 'bg-white dark:bg-[#1a1a2e] border-gray-200 dark:border-[#334155]'
            ]"
            @click="handleSkillClick(skill)"
          >
            <!-- 名称行 -->
            <div class="flex items-center gap-2 mb-2">
              <Zap class="w-5 h-5 text-yellow-500" />
              <h3 class="text-sm font-medium text-gray-800 dark:text-gray-200 flex-1">{{ skill.name }}</h3>
            </div>

            <!-- 描述行 -->
            <p class="text-xs text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{{ skill.description }}</p>

            <!-- 状态和操作按钮行 -->
            <div class="flex items-center justify-between">
              <span
                :class="[
                  'px-2 py-0.5 text-xs rounded',
                  skill.installed
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-gray-600/20 text-gray-400'
                ]"
              >
                {{ skill.installed ? '已安装' : '未安装' }}
              </span>

              <div v-if="installingId === skill.id" class="flex items-center gap-2 text-xs text-blue-500">
                <Loader2 class="w-4 h-4 animate-spin" />
                <span>安装中</span>
              </div>
              <button
                v-else-if="skill.installed"
                @click.stop="handleUninstall(skill)"
                class="flex items-center gap-1 px-2 py-1 text-xs text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 rounded transition-colors"
              >
                <Trash2 class="w-3 h-3" />
                卸载
              </button>
              <button
                v-else
                @click.stop="handleInstall(skill)"
                class="flex items-center gap-1 px-2 py-1 text-xs text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 rounded transition-colors"
              >
                <Download class="w-3 h-3" />
                安装
              </button>
            </div>

            <div
              v-if="uninstallConfirm === skill.id"
              class="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg"
              @click.stop
            >
              <div class="flex items-center gap-2 mb-2">
                <AlertCircle class="w-4 h-4 text-red-500" />
                <span class="text-sm text-red-400">确认卸载?</span>
              </div>
              <p class="text-xs text-gray-600 dark:text-gray-400 mb-3">
                卸载后将无法使用此技能，是否继续?
              </p>
              <div class="flex gap-2">
                <button
                  @click.stop="uninstallConfirm = null"
                  class="flex-1 py-1.5 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded transition-colors"
                >
                  取消
                </button>
                <button
                  @click.stop="confirmUninstall()"
                  class="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs rounded transition-colors"
                >
                  卸载
                </button>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="flex flex-col items-center justify-center h-full text-gray-500">
          <Search class="w-8 h-8 mb-2" />
          <span class="text-sm">未找到匹配的技能</span>
        </div>
      </template>

      <div v-if="activeTab === 'mcp'" class="flex flex-col items-center justify-center h-full px-4">
        <div class="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1e293b] flex items-center justify-center mb-4">
          <Plug class="w-8 h-8 text-gray-500 dark:text-gray-400" />
        </div>
        <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 mb-2">暂不支持该功能</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 text-center">
          MCP服务模块正在开发中，敬请期待后续更新。
        </p>
      </div>

      <div v-if="activeTab === 'plugins'" class="flex flex-col items-center justify-center h-full px-4">
        <div class="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1e293b] flex items-center justify-center mb-4">
          <Package class="w-8 h-8 text-orange-500 dark:text-orange-400" />
        </div>
        <h3 class="text-lg font-medium text-gray-800 dark:text-gray-200 mb-2">暂不支持该功能</h3>
        <p class="text-sm text-gray-600 dark:text-gray-400 text-center">
          插件模块正在开发中，敬请期待后续更新。
        </p>
      </div>
    </div>
  </div>
</template>
