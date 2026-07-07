<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { HelpCircle, Terminal, FolderOpen, Globe, X, FileText, MessageSquare, Zap, BookOpen, Plug, Package, Radio, Loader2, PanelLeft, PanelRight, Settings as SettingsIcon } from 'lucide-vue-next'
import AIShellLogo from '../AIShell.b6c836c4.svg'
import SessionsPanel from './components/SessionsPanel.vue'
import ShellTerminal from './components/ShellTerminal.vue'
import FileEditor from './components/FileEditor.vue'
import FileExplorer from './components/FileExplorer.vue'
import ExtendsHub from './components/ExtendsHub.vue'
import HelpCenter from './components/HelpCenter.vue'
import Settings from './components/Settings.vue'
import BestPractices from './components/BestPractices.vue'
import BestPracticesDetail from './components/BestPracticesDetail.vue'
import SkillCenter from './components/SkillCenter.vue'
import SkillCenterDetail from './components/SkillCenterDetail.vue'
import { useSettingsStore } from './store/settingsStore'
import { useSessionsStore } from './store/sessionsStore'
import { useFilesStore } from './store/filesStore'
import { useExtendsStore } from './store/extendsStore'
import type { Practice } from './types/practice'
import { storeToRefs } from 'pinia'

const MOBILE_BREAKPOINT = 768

const settingsStore = useSettingsStore()
const sessionsStore = useSessionsStore()
const filesStore = useFilesStore()
const extendsStore = useExtendsStore()

const { showEditor, showExplorer, theme } = storeToRefs(settingsStore)
const { sessions } = storeToRefs(sessionsStore)
const { openFiles } = storeToRefs(filesStore)
const { closeAllFiles } = filesStore

const showHelp = ref(false)
const showSettings = ref(false)
const selectedSkillId = ref<string | null>(null)
const selectedPractice = ref<Practice | null>(null)
const practiceLoading = ref(false)
const activeNavTab = ref<'terminal' | 'skills' | 'practices' | 'mcp' | 'plugins' | 'channel'>('terminal')
const isMobile = ref(false)
const leftPanelCollapsed = ref(false)
const rightPanelCollapsed = ref(false)
const openTabs = ref<Array<{ key: string; label: string; icon: any }>>([
  { key: 'terminal', label: '对话终端', icon: MessageSquare },
])

const hasEditor = computed(() => openFiles.value.length > 0)

const installedCount = computed(() => extendsStore.skills.filter(s => s.installed).length)
const totalCount = computed(() => extendsStore.skills.length)

const navItems = computed(() => [
  { key: 'terminal' as const, label: '对话终端', icon: MessageSquare, disabled: false, visible: true, badge: sessions.value.length > 0 ? sessions.value.length : undefined },
  { key: 'practices' as const, label: '最佳实践', icon: BookOpen, disabled: false, visible: true },
  { key: 'skills' as const, label: '技能中心', icon: Zap, disabled: false, visible: true, badge: `${installedCount.value}/${totalCount.value}` },
  { key: 'mcp' as const, label: 'MCP服务', icon: Plug, disabled: true, visible: true },
  { key: 'plugins' as const, label: '插件', icon: Package, disabled: true, visible: true },
  { key: 'channel' as const, label: '渠道', icon: Radio, disabled: true, visible: true },
].filter(item => item.visible))

function checkMobile() {
  const mobile = window.innerWidth < MOBILE_BREAKPOINT
  isMobile.value = mobile
  if (mobile) {
    leftPanelCollapsed.value = true
    rightPanelCollapsed.value = true
  }
}

function handleNavClick(key: 'terminal' | 'skills' | 'practices' | 'mcp' | 'plugins' | 'channel') {
  if (isMobile.value) {
    leftPanelCollapsed.value = true
  }
  if (key === 'terminal') {
    activeNavTab.value = 'terminal'
    if (!openTabs.value.find(t => t.key === 'terminal')) {
      openTabs.value = [{ key: 'terminal', label: '对话终端', icon: MessageSquare }, ...openTabs.value]
    }
  } else if (key === 'practices') {
    activeNavTab.value = 'practices'
    if (!openTabs.value.find(t => t.key === 'practices')) {
      openTabs.value = [...openTabs.value, { key: 'practices', label: '最佳实践', icon: BookOpen }]
    }
  } else if (key === 'skills') {
    activeNavTab.value = 'skills'
    if (!openTabs.value.find(t => t.key === 'skills')) {
      openTabs.value = [...openTabs.value, { key: 'skills', label: '技能中心', icon: Zap }]
    }
  }
}

function handleCloseTab(key: string) {
  if (key === 'terminal') return
  openTabs.value = openTabs.value.filter(t => t.key !== key)
  if (activeNavTab.value === key) {
    activeNavTab.value = 'terminal'
  }
}

async function handlePracticeSelect(practice: Practice) {
  practiceLoading.value = true
  selectedPractice.value = practice
  await new Promise(resolve => setTimeout(resolve, 0))
  practiceLoading.value = false
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
  document.documentElement.className = theme.value === 'dark' ? 'dark' : ''
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

watch(theme, (newTheme) => {
  document.documentElement.className = newTheme === 'dark' ? 'dark' : ''
})

watch([hasEditor, isMobile], ([newHasEditor, newIsMobile]) => {
  if (newIsMobile && newHasEditor) {
    rightPanelCollapsed.value = true
  }
})
</script>

<template>
  <div class="h-screen flex relative bg-gray-100 dark:bg-[#0f172a]">
    <!-- 左侧区域：系统标题、导航菜单、会话 -->
    <div
      v-if="!leftPanelCollapsed"
      :class="isMobile ? 'absolute inset-y-0 left-0 z-40 w-[85vw] max-w-sm' : 'flex-shrink-0 w-72'"
      class="flex flex-col bg-white dark:bg-[#1e293b] border-r border-gray-200 dark:border-[#334155]"
    >
      <!-- 左侧标题栏 -->
      <div class="h-12 flex items-center justify-between px-3 border-b border-gray-200 dark:border-[#334155]">
        <div class="flex items-center gap-2">
          <img :src="AIShellLogo" alt="AI Shell" class="w-6 h-6" />
          <span class="text-sm font-bold text-gray-800 dark:text-gray-200">
            AI Shell
          </span>
        </div>
        <button
          v-if="isMobile"
          @click="leftPanelCollapsed = true"
          class="p-1 rounded hover:bg-gray-100 dark:hover:bg-[#334155] text-gray-600 dark:text-gray-400"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <!-- 导航菜单 -->
      <div class="flex flex-col py-2 px-2 border-b border-gray-200 dark:border-[#334155]">
        <button
          v-for="item in navItems"
          :key="item.key"
          :disabled="item.disabled"
          @click="!item.disabled && handleNavClick(item.key)"
          :class="[
            'flex items-center gap-2 px-3 py-2 rounded-md text-sm w-full transition-colors',
            item.disabled
              ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
              : activeNavTab === item.key
              ? 'bg-blue-50 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#334155]'
          ]"
          :title="item.label"
        >
          <component :is="item.icon" class="w-4 h-4 flex-shrink-0" />
          <span>{{ item.label }}</span>
          <span v-if="item.badge" class="text-xs ml-auto text-gray-500 dark:text-gray-400">
            {{ item.badge }}
          </span>
          <span v-if="item.disabled" class="text-xs ml-auto text-gray-400 dark:text-gray-600">待开放</span>
        </button>
      </div>

      <!-- 会话面板 -->
      <div class="flex-1 overflow-hidden">
        <SessionsPanel />
      </div>

      <!-- 底部按钮 -->
      <div class="flex flex-col py-2 px-2 border-t gap-1 border-gray-200 dark:border-[#334155]">
        <button
          @click="showSettings = true"
          class="flex items-center gap-2 px-3 py-2 rounded-md text-sm w-full transition-colors text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#334155]"
          title="设置"
        >
          <SettingsIcon class="w-4 h-4 flex-shrink-0" />
          <span>设置</span>
        </button>
        <button
          @click="showHelp = true"
          class="flex items-center gap-2 px-3 py-2 rounded-md text-sm w-full transition-colors text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#334155]"
          title="帮助中心"
        >
          <HelpCircle class="w-4 h-4 flex-shrink-0" />
          <span>帮助中心</span>
        </button>
      </div>
    </div>

    <!-- 中间区域 -->
    <div class="flex-1 flex overflow-hidden">
      <!-- 技能详情面板 -->
      <div
        v-if="selectedSkillId"
        :class="isMobile ? 'absolute inset-y-0 left-0 z-50 w-full' : 'flex-shrink-0 w-80'"
        class="flex flex-col bg-white dark:bg-[#1e293b] border-r border-gray-200 dark:border-[#334155]"
      >
        <div class="flex-1 overflow-hidden">
          <SkillCenterDetail :skill-id="selectedSkillId" @close="selectedSkillId = null" />
        </div>
      </div>

      <!-- 实践详情面板 -->
      <div
        v-if="selectedPractice"
        :class="isMobile ? 'absolute inset-y-0 left-0 z-50 w-full' : 'flex-shrink-0 w-80'"
        class="flex flex-col bg-white dark:bg-[#1e293b] border-r border-gray-200 dark:border-[#334155]"
      >
        <div class="flex-1 overflow-hidden">
          <BestPracticesDetail :practice="selectedPractice" @close="selectedPractice = null" />
        </div>
      </div>

      <!-- 功能tab和内容区域 -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Tab栏 -->
        <div v-if="openTabs.length > 0" class="h-10 flex items-center border-b bg-white dark:bg-[#1e293b] border-gray-200 dark:border-[#334155]">
          <button
            @click="leftPanelCollapsed = !leftPanelCollapsed"
            class="flex-shrink-0 px-2 h-full flex items-center justify-center transition-colors hover:bg-gray-100 dark:hover:bg-[#334155] text-gray-600 dark:text-gray-400"
            :title="leftPanelCollapsed ? '展开左侧面板' : '收起左侧面板'"
          >
            <PanelLeft class="w-4 h-4" />
          </button>

          <div class="flex-1 flex items-center overflow-x-auto">
            <div
              v-for="tab in openTabs"
              :key="tab.key"
              :class="[
                'flex items-center gap-1 px-3 py-2 cursor-pointer transition-colors',
                activeNavTab === tab.key
                  ? 'bg-blue-50 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#334155]'
              ]"
              @click="tab.key !== 'mcp' && tab.key !== 'plugins' && tab.key !== 'channel' && (activeNavTab = tab.key as typeof activeNavTab)"
            >
              <component :is="tab.icon" class="w-3.5 h-3.5" />
              <span class="text-xs whitespace-nowrap">{{ tab.label }}</span>
              <button
                v-if="tab.key !== 'terminal'"
                @click.stop="handleCloseTab(tab.key)"
                class="ml-1 p-0.5 hover:bg-gray-200 dark:hover:bg-[#475569] rounded"
              >
                <X class="w-3 h-3" />
              </button>
            </div>
          </div>

          <button
            @click="rightPanelCollapsed = !rightPanelCollapsed"
            class="flex-shrink-0 px-2 h-full flex items-center justify-center transition-colors hover:bg-gray-100 dark:hover:bg-[#334155] text-gray-600 dark:text-gray-400"
            :title="rightPanelCollapsed ? '展开右侧面板' : '收起右侧面板'"
          >
            <PanelRight class="w-4 h-4" />
          </button>
        </div>

        <!-- 功能页面内容 -->
        <div class="flex-1 overflow-hidden">
          <div v-if="activeNavTab === 'terminal'" class="h-full flex flex-col">
            <ShellTerminal />
          </div>
          <div v-if="activeNavTab === 'practices'" class="h-full overflow-hidden">
            <BestPractices @practice-select="handlePracticeSelect" />
          </div>
          <div v-if="activeNavTab === 'skills'" class="h-full overflow-hidden">
            <SkillCenter @skill-select="(skill: any) => selectedSkillId = skill.id" />
          </div>
        </div>
      </div>
    </div>

    <!-- 文件编辑器面板 -->
    <div
      v-if="hasEditor && showEditor"
      :class="isMobile ? 'absolute inset-y-0 right-0 z-40 w-full' : 'flex-shrink-0 w-80'"
      class="flex flex-col bg-white dark:bg-[#1e293b] border-l border-gray-200 dark:border-[#334155]"
    >
      <div class="h-12 flex items-center justify-between px-3 border-b border-gray-200 dark:border-[#334155]">
        <div class="flex items-center gap-2">
          <div class="w-6 h-6 rounded bg-blue-500/20 flex items-center justify-center">
            <FileText class="w-4 h-4 text-blue-400" />
          </div>
          <span class="text-xs text-blue-400">文件编辑器</span>
        </div>
        <button
          @click="closeAllFiles()"
          class="p-1.5 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-[#334155]"
          title="关闭文件编辑器"
        >
          <X class="w-4 h-4 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400" />
        </button>
      </div>
      <div class="flex-1 overflow-hidden">
        <FileEditor />
      </div>
    </div>

    <!-- 右侧资源管理器 -->
    <div
      v-if="showExplorer && !rightPanelCollapsed"
      :class="isMobile ? 'absolute inset-y-0 right-0 z-40 w-[85vw] max-w-sm' : 'flex-shrink-0 w-80'"
      class="flex flex-col bg-white dark:bg-[#1e293b] border-l border-gray-200 dark:border-[#334155]"
    >
      <div class="h-12 flex items-center justify-between px-3 border-b border-gray-200 dark:border-[#334155]">
        <div class="flex items-center gap-2">
          <FolderOpen class="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span class="text-xs font-medium text-blue-600 dark:text-blue-400">资源管理器</span>
        </div>
        <button
          v-if="isMobile"
          @click="rightPanelCollapsed = true"
          class="p-1 rounded hover:bg-gray-100 dark:hover:bg-[#334155] text-gray-600 dark:text-gray-400"
        >
          <X class="w-4 h-4" />
        </button>
      </div>
      <div class="flex-1 overflow-hidden">
        <FileExplorer />
      </div>
    </div>

    <!-- 移动端遮罩层 -->
    <div
      v-if="isMobile && (!leftPanelCollapsed || !rightPanelCollapsed)"
      class="absolute inset-0 z-30 bg-black/40"
      @click="leftPanelCollapsed = true; rightPanelCollapsed = true"
    />

    <!-- 帮助中心 -->
    <HelpCenter v-if="showHelp" @close="showHelp = false" />

    <!-- 设置面板 -->
    <Settings v-if="showSettings" @close="showSettings = false" />
  </div>
</template>
