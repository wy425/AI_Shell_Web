<script setup lang="ts">
import { X, Zap, User, Calendar, Tag, ExternalLink, CheckCircle2, Settings, Info } from 'lucide-vue-next'
import type { Extension } from '../store/extendsStore'

interface Props {
  skill: Extension
  onClose: () => void
}

defineProps<Props>()
</script>

<template>
  <div class="h-full flex flex-col bg-[#0f172a]">
    <div class="h-10 flex items-center justify-between px-3 border-b border-[#334155] bg-[#1e293b]">
      <div class="flex items-center gap-2">
        <div class="w-6 h-6 rounded bg-green-500/20 flex items-center justify-center">
          <Zap class="w-4 h-4 text-green-400" />
        </div>
        <span class="text-xs text-gray-300 truncate max-w-[280px]">{{ skill.name }}</span>
      </div>
      <button
        @click="onClose"
        class="p-1.5 rounded hover:bg-[#334155] transition-colors"
        title="关闭"
      >
        <X class="w-4 h-4 text-gray-400 hover:text-red-400" />
      </button>
    </div>

    <div class="flex-1 overflow-y-auto p-4">
      <div class="bg-[#1e293b] border border-[#334155] rounded-lg overflow-hidden">
        <div class="p-4 border-b border-[#334155]">
          <div class="flex items-center gap-2 mb-3">
            <Zap class="w-5 h-5 text-yellow-400" />
            <h2 class="text-base font-semibold text-gray-100">{{ skill.name }}</h2>
            <span :class="['px-2 py-0.5 text-xs rounded', skill.installed ? 'bg-green-500/20 text-green-400' : 'bg-gray-600/20 text-gray-400']">
              {{ skill.installed ? '已安装' : '未安装' }}
            </span>
          </div>
          <p class="text-sm text-gray-400 leading-relaxed">{{ skill.description }}</p>
        </div>

        <div class="p-4 border-b border-[#334155]">
          <div class="flex items-center gap-2 mb-3">
            <Info class="w-4 h-4 text-blue-400" />
            <h3 class="text-xs font-medium text-gray-300">基本信息</h3>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="flex items-center gap-2 text-xs">
              <User class="w-3.5 h-3.5 text-gray-500" />
              <span class="text-gray-400">作者</span>
              <span class="text-gray-200 ml-auto">{{ skill.author }}</span>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <Tag class="w-3.5 h-3.5 text-gray-500" />
              <span class="text-gray-400">版本</span>
              <span class="text-gray-200 ml-auto">{{ skill.version }}</span>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <Settings class="w-3.5 h-3.5 text-gray-500" />
              <span class="text-gray-400">分类</span>
              <span class="text-gray-200 ml-auto">{{ skill.category }}</span>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <Calendar class="w-3.5 h-3.5 text-gray-500" />
              <span class="text-gray-400">更新</span>
              <span class="text-gray-200 ml-auto">{{ skill.updateTime }}</span>
            </div>
          </div>
        </div>

        <div class="p-4 border-b border-[#334155]">
          <div class="flex items-center gap-2 mb-3">
            <CheckCircle2 class="w-4 h-4 text-green-400" />
            <h3 class="text-xs font-medium text-gray-300">状态</h3>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs text-gray-400">安装状态</span>
            <div class="flex items-center gap-2">
              <span :class="['w-2 h-2 rounded-full', skill.installed ? 'bg-green-500' : 'bg-gray-500']" />
              <span :class="['text-xs', skill.installed ? 'text-green-400' : 'text-gray-400']">
                {{ skill.installed ? '已安装' : '未安装' }}
              </span>
            </div>
          </div>
          <div class="flex items-center justify-between mt-2">
            <span class="text-xs text-gray-400">启用状态</span>
            <div class="flex items-center gap-2">
              <span :class="['w-2 h-2 rounded-full', skill.enabled ? 'bg-blue-500' : 'bg-gray-500']" />
              <span :class="['text-xs', skill.enabled ? 'text-blue-400' : 'text-gray-400']">
                {{ skill.enabled ? '已启用' : '已禁用' }}
              </span>
            </div>
          </div>
        </div>

        <div class="p-4">
          <div class="flex items-center gap-2 mb-3">
            <ExternalLink class="w-4 h-4 text-purple-400" />
            <h3 class="text-xs font-medium text-gray-300">外部链接</h3>
          </div>
          <a
            :href="skill.detailUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center justify-between w-full px-3 py-2 bg-[#334155]/50 hover:bg-[#334155] rounded-lg text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            <span>查看官方详情页</span>
            <ExternalLink class="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  </div>
</template>
