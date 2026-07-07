<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Zap, Download, Trash2, Loader2, AlertCircle, Tag, Clock, X } from 'lucide-vue-next'
import MarkdownIt from 'markdown-it'
import { useExtendsStore } from '../store/extendsStore'
import { storeToRefs } from 'pinia'
import type { Extension } from '../store/extendsStore'

interface Props {
  skillId: string
}
const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'close'): void
}>()

// 从GitHub raw URL获取SKILL.md内容
const getSkillMdUrl = (skillName: string) => {
  const skillPathMap: Record<string, string> = {
    // BSS/Billing
    'huawei-cloud-billing-scout': 'skills/bss/billing/huawei-cloud-billing-scout/SKILL.md',
    'huawei-cloud-business-support-query': 'skills/bss/billing/huawei-cloud-business-support-query/SKILL.md',
    // DevTools
    'huawei-cloud-find-skills': 'skills/devtools/common/huawei-cloud-find-skills/SKILL.md',
    'huawei-cloud-cli-guidance': 'skills/devtools/cli/huawei-cloud-cli-guidance/SKILL.md',
    'huawei-cloud-terraform-generator': 'skills/devtools/terraform/huawei-cloud-terraform-generator/SKILL.md',
    'huawei-cloud-terraform-installer': 'skills/devtools/terraform/huawei-cloud-terraform-installer/SKILL.md',
    // Container
    'huawei-cloud-cci-instance-management': 'skills/container/cci/huawei-cloud-cci-instance-management/SKILL.md',
    'huawei-cloud-cce-env-assessment': 'skills/solution/csm/huawei-cloud-cce-env-assessment/SKILL.md',
    'huawei-cloud-cce-cluster-management': 'skills/container/cce/huawei-cloud-cce-cluster-management/SKILL.md',
    'huawei-cloud-swr-image-management': 'skills/container/swr/huawei-cloud-swr-image-management/SKILL.md',
    // Computing
    'huawei-cloud-flexus-l-server-openclaw-deployment': 'skills/computing/flexus-l/huawei-cloud-flexus-l-server-openclaw-deployment/SKILL.md',
    'huawei-cloud-flexus-l-server-scripts-excute': 'skills/computing/flexus-l/huawei-cloud-flexus-l-server-scripts-excute/SKILL.md',
    'huawei-cloud-flexus-l-server-manage': 'skills/computing/flexus-l/huawei-cloud-flexus-l-server-manage/SKILL.md',
    'huawei-cloud-ecs-passwordless-login': 'skills/computing/ecs/huawei-cloud-ecs-passwordless-login/SKILL.md',
    'huawei-cloud-functiongraph-function-create': 'skills/computing/functiongraph/huawei-cloud-functiongraph-function-create/SKILL.md',
    'huawei-cloud-functiongraph-trigger-create': 'skills/computing/functiongraph/huawei-cloud-functiongraph-trigger-create/SKILL.md',
    // Monitoring
    'huawei-cloud-ecs-alert': 'skills/monitoring/ecs/huawei-cloud-ecs-alert/SKILL.md',
    'huawei-cloud-ces-ecs-monitoring': 'skills/monitoring/ces/huawei-cloud-ces-ecs-monitoring/SKILL.md',
    // Storage
    'huawei-cloud-obs-upload': 'skills/storage/obs/huawei-cloud-obs-upload/SKILL.md',
    'huawei-cloud-obs-bucket-create': 'skills/storage/obs/huawei-cloud-obs-bucket-create/SKILL.md',
    'huawei-cloud-obs-stats': 'skills/storage/obs/huawei-cloud-obs-stats/SKILL.md',
    'huawei-cloud-obs-website-host': 'skills/storage/obs/huawei-cloud-obs-website-host/SKILL.md',
    // AI/ModelArts
    'huawei-cloud-ascend-remote-connect': 'skills/ai/modelarts/huawei-cloud-ascend-remote-connect/SKILL.md',
    'huawei-cloud-ascend-command': 'skills/ai/modelarts/huawei-cloud-ascend-command/SKILL.md',
    'huawei-cloud-ges-graph': 'skills/ai/ges/huawei-cloud-ges-graph/SKILL.md',
    'huawei-cloud-maas-tokens-usage': 'skills/ai/maas/huawei-cloud-maas-tokens-usage/SKILL.md',
    // Solution
    'huawei-cloud-sac-yolo': 'skills/solution/sac/huawei-cloud-sac-yolo/SKILL.md',
    'huawei-cloud-sac-new-api': 'skills/solution/sac/huawei-cloud-sac-new-api/SKILL.md',
    // Network
    'huawei-cloud-eip-cost-optimizer': 'skills/network/eip/huawei-cloud-eip-cost-optimizer/SKILL.md',
    // BigData
    'huawei-cloud-dws-cpu-diag': 'skills/bigdata/dws/huawei-cloud-dws-cpu-diag/SKILL.md',
    // Security
    'huawei-cloud-iam-query': 'skills/security/iam/huawei-cloud-iam-query/SKILL.md',
  }

  const path = skillPathMap[skillName]
  if (path) {
    return `https://raw.githubusercontent.com/huaweicloud/huaweicloud-skills/master/${path}`
  }
  return null
}

// 从SKILL.md内容中提取frontmatter和正文
const parseSkillMd = (content: string) => {
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (frontmatterMatch) {
    const frontmatterStr = frontmatterMatch[1]
    const body = frontmatterMatch[2]

    // 解析frontmatter
    const descriptionMatch = frontmatterStr.match(/description:\s*["']?([^"'\n]+)["']?/)
    const tagsMatch = frontmatterStr.match(/tags:\s*\[([^\]]+)\]/)
    const nameMatch = frontmatterStr.match(/name:\s*["']?([^"'\n]+)["']?/)

    return {
      name: nameMatch?.[1]?.trim() || '',
      description: descriptionMatch?.[1]?.trim() || '',
      tags: tagsMatch?.[1]?.split(',').map(t => t.trim().replace(/["']/g, '')) || [],
      body,
    }
  }

  return {
    name: '',
    description: '',
    tags: [],
    body: content,
  }
}

// markdown-it 实例
const md = new MarkdownIt()
// 为表格包裹 div 以支持横向滚动（与 React 版本结构一致）
md.renderer.rules.table_open = (tokens, idx, options, env, self) => {
  return '<div class="overflow-x-auto mb-4">' + self.renderToken(tokens, idx, options)
}
md.renderer.rules.table_close = (tokens, idx, options, env, self) => {
  return self.renderToken(tokens, idx, options) + '</div>'
}
// 链接在新标签页打开
const defaultLinkRender = md.renderer.rules.link_open || ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options))
md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  tokens[idx].attrSet('target', '_blank')
  tokens[idx].attrSet('rel', 'noopener noreferrer')
  return defaultLinkRender(tokens, idx, options, env, self)
}

const store = useExtendsStore()
const { skills } = storeToRefs(store)
const { installSkill, uninstallSkill } = store

const uninstallConfirm = ref<string | null>(null)
const installingId = ref<string | null>(null)
const skillMdContent = ref<string | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const selectedSkill = computed(() => skills.value.find(s => s.id === props.skillId))

const fetchSkillMd = async (skill: Extension) => {
  loading.value = true
  error.value = null
  skillMdContent.value = null

  const url = getSkillMdUrl(skill.name)
  if (!url) {
    // 没有SKILL.md文件，不报错，直接显示基本信息
    loading.value = false
    return
  }

  try {
    const response = await fetch(url)
    if (response.ok) {
      const content = await response.text()
      skillMdContent.value = content
    }
    // 如果获取失败，不报错，静默使用基本信息
  } catch {
    // 静默失败，使用基本信息
  } finally {
    loading.value = false
  }
}

watch(selectedSkill, (newSkill) => {
  if (!newSkill) {
    emit('close')
    return
  }
  fetchSkillMd(newSkill)
}, { immediate: true })

const handleInstall = () => {
  if (!selectedSkill.value) return
  installingId.value = selectedSkill.value.id
  setTimeout(() => {
    installSkill(selectedSkill.value!.id)
    installingId.value = null
  }, 1500)
}

const handleUninstall = () => {
  if (!selectedSkill.value) return
  uninstallConfirm.value = selectedSkill.value.id
}

const confirmUninstall = () => {
  if (uninstallConfirm.value) {
    uninstallSkill(uninstallConfirm.value)
    uninstallConfirm.value = null
  }
}

const parsedMd = computed(() => skillMdContent.value ? parseSkillMd(skillMdContent.value) : null)
const description = computed(() => parsedMd.value?.description || selectedSkill.value?.description || '')
const tags = computed(() => parsedMd.value?.tags.length ? parsedMd.value.tags : (selectedSkill.value?.category.split(' ') || []))
const bodyContent = computed(() => parsedMd.value?.body || skillMdContent.value || '')
const hasMdContent = computed(() => !!bodyContent.value)
const renderedMd = computed(() => hasMdContent.value ? md.render(bodyContent.value) : '')
</script>

<template>
  <div v-if="selectedSkill" class="h-full flex flex-col">
    <!-- 内容区域 -->
    <div class="flex-1 overflow-y-auto p-4">
      <div v-if="loading" class="flex flex-col items-center justify-center py-12 text-gray-500">
        <Loader2 class="w-6 h-6 animate-spin mb-2" />
        <span class="text-xs">加载中...</span>
      </div>

      <template v-else>
        <!-- 技能标题 -->
        <div class="flex items-start justify-between mb-3">
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
              <Zap class="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <h1 class="text-base font-semibold text-gray-800 dark:text-gray-200 mb-1">{{ parsedMd?.name || selectedSkill.name }}</h1>
              <span
                :class="[
                  'inline-block px-2 py-0.5 text-xs rounded',
                  selectedSkill.installed
                    ? 'bg-green-500/20 text-green-600 dark:bg-green-500/20 dark:text-green-400'
                    : 'bg-gray-200 text-gray-600 dark:bg-gray-600/20 dark:text-gray-400'
                ]"
              >
                {{ selectedSkill.installed ? '已安装' : '未安装' }}
              </span>
            </div>
          </div>

          <button
            @click="emit('close')"
            class="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-[#334155] transition-colors"
            title="关闭"
          >
            <X class="w-4 h-4 text-gray-600 dark:text-gray-400 hover:text-red-400" />
          </button>
        </div>

        <!-- 标签 -->
        <div v-if="tags.length > 0" class="flex flex-wrap gap-1.5 mb-4">
          <span
            v-for="(tag, index) in tags"
            :key="index"
            class="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded dark:bg-[#334155] dark:text-gray-300"
          >
            <Tag class="w-3 h-3" />
            {{ tag }}
          </span>
        </div>

        <!-- 操作按钮 + 更新时间 -->
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <div v-if="installingId === selectedSkill.id" class="flex items-center gap-1.5 text-xs text-blue-500">
              <Loader2 class="w-3.5 h-3.5 animate-spin" />
              <span>安装中...</span>
            </div>
            <button
              v-else-if="selectedSkill.installed"
              @click="handleUninstall"
              class="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-600 hover:text-red-700 bg-red-500/10 hover:bg-red-500/20 rounded transition-colors dark:text-red-400 dark:hover:text-red-300"
            >
              <Trash2 class="w-3.5 h-3.5" />
              卸载
            </button>
            <button
              v-else
              @click="handleInstall"
              class="flex items-center gap-1.5 px-3 py-1.5 text-xs text-blue-600 hover:text-blue-700 bg-blue-500/10 hover:bg-blue-500/20 rounded transition-colors dark:text-blue-400 dark:hover:text-blue-300"
            >
              <Download class="w-3.5 h-3.5" />
              安装
            </button>
          </div>

          <!-- 更新时间 -->
          <div class="flex items-center gap-1 text-xs text-gray-500">
            <Clock class="w-3.5 h-3.5" />
            <span>{{ selectedSkill.updateTime }}</span>
          </div>
        </div>

        <div v-if="uninstallConfirm === selectedSkill.id" class="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
          <div class="flex items-center gap-1.5 mb-2">
            <AlertCircle class="w-4 h-4 text-red-500" />
            <span class="text-xs text-red-600 dark:text-red-400 font-medium">确认卸载?</span>
          </div>
          <p class="text-xs text-gray-600 dark:text-gray-400 mb-2">
            卸载后将无法使用此技能，是否继续?
          </p>
          <div class="flex gap-2">
            <button
              @click="uninstallConfirm = null"
              class="flex-1 py-1.5 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded transition-colors dark:bg-gray-600 dark:hover:bg-gray-700"
            >
              取消
            </button>
            <button
              @click="confirmUninstall"
              class="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs rounded transition-colors"
            >
              卸载
            </button>
          </div>
        </div>

        <!-- Markdown内容 -->
        <div
          v-if="hasMdContent"
          class="prose prose-sm max-w-none dark:prose-invert
            [&_h1]:text-lg [&_h1]:font-bold [&_h1]:text-gray-800 dark:[&_h1]:text-gray-200 [&_h1]:mt-6 [&_h1]:mb-3 [&_h1]:pb-2 [&_h1]:border-b [&_h1]:border-gray-200 dark:[&_h1]:border-[#334155]
            [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-gray-800 dark:[&_h2]:text-gray-200 [&_h2]:mt-5 [&_h2]:mb-2
            [&_h3]:text-sm [&_h3]:font-medium [&_h3]:text-gray-700 dark:[&_h3]:text-gray-300 [&_h3]:mt-4 [&_h3]:mb-1.5
            [&_p]:text-sm [&_p]:text-gray-600 dark:[&_p]:text-gray-400 [&_p]:mb-3 [&_p]:leading-relaxed
            [&_ul]:list-disc [&_ul]:list-inside [&_ul]:text-sm [&_ul]:text-gray-600 dark:[&_ul]:text-gray-400 [&_ul]:mb-3 [&_ul]:space-y-1
            [&_ol]:list-decimal [&_ol]:list-inside [&_ol]:text-sm [&_ol]:text-gray-600 dark:[&_ol]:text-gray-400 [&_ol]:mb-3 [&_ol]:space-y-1
            [&_li]:text-sm [&_li]:text-gray-600 dark:[&_li]:text-gray-400
            [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:bg-gray-100 dark:[&_code]:bg-[#334155] [&_code]:rounded [&_code]:text-xs [&_code]:text-gray-700 dark:[&_code]:text-gray-300 [&_code]:font-mono
            [&_pre]:p-3 [&_pre]:bg-gray-50 dark:[&_pre]:bg-[#1a1a2e] [&_pre]:rounded [&_pre]:overflow-x-auto [&_pre]:mb-3
            [&_pre_code]:block [&_pre_code]:p-3 [&_pre_code]:bg-gray-50 dark:[&_pre_code]:bg-[#1a1a2e] [&_pre_code]:rounded [&_pre_code]:text-xs [&_pre_code]:text-gray-700 dark:[&_pre_code]:text-gray-300 [&_pre_code]:overflow-x-auto [&_pre_code]:font-mono
            [&_table]:min-w-full [&_table]:text-xs [&_table]:text-gray-600 dark:[&_table]:text-gray-400 [&_table]:border [&_table]:border-gray-200 dark:[&_table]:border-[#334155]
            [&_th]:px-3 [&_th]:py-2 [&_th]:bg-gray-100 dark:[&_th]:bg-[#334155] [&_th]:text-gray-700 dark:[&_th]:text-gray-300 [&_th]:font-medium [&_th]:border [&_th]:border-gray-200 dark:[&_th]:border-[#334155] [&_th]:text-left
            [&_td]:px-3 [&_td]:py-2 [&_td]:border [&_td]:border-gray-200 dark:[&_td]:border-[#334155]
            [&_a]:text-blue-600 dark:[&_a]:text-blue-400 [&_a:hover]:text-blue-500 dark:[&_a:hover]:text-blue-300 [&_a]:underline
            [&_blockquote]:border-l-2 [&_blockquote]:border-blue-500/50 [&_blockquote]:bg-blue-500/5 [&_blockquote]:pl-3 [&_blockquote]:py-2 [&_blockquote]:my-3 [&_blockquote]:text-sm [&_blockquote]:text-gray-600 dark:[&_blockquote]:text-gray-400
            [&_hr]:border-gray-200 dark:[&_hr]:border-[#334155] [&_hr]:my-4
            [&_strong]:font-semibold [&_strong]:text-gray-700 dark:[&_strong]:text-gray-300
            [&_em]:text-gray-600 dark:[&_em]:text-gray-400 [&_em]:italic"
          v-html="renderedMd"
        />

        <!-- 没有SKILL.md时的提示 -->
        <div v-if="!hasMdContent" class="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg dark:bg-[#334155]/30 dark:border-[#334155]">
          <p class="text-xs text-gray-600 dark:text-gray-400">该技能的详细文档暂未公开，可通过上方描述了解功能。</p>
        </div>
      </template>
    </div>
  </div>
</template>
