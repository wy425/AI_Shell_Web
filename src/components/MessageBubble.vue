<script setup lang="ts">
import { ref } from 'vue'
import { Terminal, Loader2, CheckCircle2, Code2, X, Bot, User } from 'lucide-vue-next'
import { useFilesStore } from '../store/filesStore'
import type { ChatMessage } from '../store/sessionsStore'

const generateAIResponse = (userMessage: string): { thought: string; commands?: Array<{ cmd: string; desc: string }> } => {
  if (userMessage.includes('ECS') || userMessage.includes('实例') || userMessage.includes('查询')) {
    return {
      thought: '好的，我来帮你查询 ECS 实例列表。我会使用命令获取当前区域所有实例的状态信息。',
      commands: [
        { cmd: 'hcloud ECS ListServers --region cn-north-4 --limit 20', desc: '查询华北-北京四区域的所有ECS实例' }
      ]
    }
  }
  if (userMessage.includes('OBS') || userMessage.includes('桶') || userMessage.includes('存储')) {
    return {
      thought: '我来帮你操作 OBS（对象存储服务）。请确认桶名称、存储类别和区域。',
      commands: [
        { cmd: 'hcloud OBS CreateBucket --bucket my-bucket --region cn-north-4', desc: '创建OBS桶' }
      ]
    }
  }
  if (userMessage.includes('VPC') || userMessage.includes('网络')) {
    return {
      thought: '我来帮你查看 VPC 网络配置信息。',
      commands: [
        { cmd: 'hcloud VPC ListVpcs --region cn-north-4', desc: '查询VPC列表' }
      ]
    }
  }
  if (userMessage.includes('告警') || userMessage.includes('CES')) {
    return {
      thought: '我来帮你配置 CES 告警规则。',
      commands: [
        { cmd: 'hcloud CES ListAlarms --region cn-north-4', desc: '查询现有告警规则' }
      ]
    }
  }
  return {
    thought: '我理解你的需求：「' + userMessage.slice(0, 50) + '」。让我分析一下需要执行的操作...',
    commands: [
      { cmd: '# 请补充更多细节，我会生成精确的命令', desc: '等待更多信息' }
    ]
  }
}

interface Props {
  message: ChatMessage
}

const props = defineProps<Props>()

const filesStore = useFilesStore()
const { createFile } = filesStore

const executing = ref(false)
const executed = ref(false)

const isUser = props.message.role === 'user'

const responseData = isUser ? null : generateAIResponse(props.message.content)

const handleExecute = () => {
  executing.value = true

  setTimeout(() => {
    executing.value = false
    executed.value = true

    if (responseData?.commands) {
      responseData.commands.forEach(cmd => {
        if (cmd.cmd.includes('ECS') || cmd.cmd.includes('ListServers')) {
          const ecsResult = `{
  "servers": [
    {
      "id": "ecs-001",
      "name": "web-server-01",
      "status": "ACTIVE",
      "flavor": "c3.large.2",
      "image": "Ubuntu 20.04",
      "created_at": "2024-01-15T08:30:00Z"
    },
    {
      "id": "ecs-002",
      "name": "api-server-01",
      "status": "ACTIVE",
      "flavor": "c3.xlarge.4",
      "image": "CentOS 7.9",
      "created_at": "2024-01-16T10:20:00Z"
    },
    {
      "id": "ecs-003",
      "name": "db-server-01",
      "status": "SHUTOFF",
      "flavor": "m3.large.8",
      "image": "MySQL 8.0",
      "created_at": "2024-01-17T14:45:00Z"
    }
  ],
  "total": 3,
  "region": "cn-north-4"
}`
          createFile('/', 'ecs_instances.json', ecsResult)

          const ecsHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ECS 实例状态报告</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f0f2f5; padding: 20px; }
    .container { max-width: 1200px; margin: 0 auto; }
    h1 { color: #1a237e; margin-bottom: 20px; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
    .stat-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .stat-card h3 { font-size: 14px; color: #666; margin-bottom: 8px; }
    .stat-card .value { font-size: 32px; font-weight: bold; }
    .stat-card.total .value { color: #1976d2; }
    .stat-card.active .value { color: #4caf50; }
    .stat-card.stopped .value { color: #f44336; }
    .table-container { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #1976d2; color: white; padding: 12px 16px; text-align: left; font-weight: 500; }
    td { padding: 12px 16px; border-bottom: 1px solid #e0e0e0; }
    tr:hover { background: #f5f5f5; }
    .status { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; }
    .status.active { background: #e8f5e9; color: #2e7d32; }
    .status.stopped { background: #ffebee; color: #c62828; }
    .region { color: #666; font-size: 14px; margin-bottom: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>ECS 实例状态报告</h1>
    <p class="region">区域：华北-北京四 (cn-north-4)</p>
    
    <div class="stats">
      <div class="stat-card total">
        <h3>总实例数</h3>
        <div class="value">3</div>
      </div>
      <div class="stat-card active">
        <h3>运行中</h3>
        <div class="value">2</div>
      </div>
      <div class="stat-card stopped">
        <h3>已停止</h3>
        <div class="value">1</div>
      </div>
    </div>
    
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>实例ID</th>
            <th>名称</th>
            <th>状态</th>
            <th>规格</th>
            <th>镜像</th>
            <th>创建时间</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ecs-001</td>
            <td>web-server-01</td>
            <td><span class="status active">运行中</span></td>
            <td>c3.large.2</td>
            <td>Ubuntu 20.04</td>
            <td>2024-01-15 08:30:00</td>
          </tr>
          <tr>
            <td>ecs-002</td>
            <td>api-server-01</td>
            <td><span class="status active">运行中</span></td>
            <td>c3.xlarge.4</td>
            <td>CentOS 7.9</td>
            <td>2024-01-16 10:20:00</td>
          </tr>
          <tr>
            <td>ecs-003</td>
            <td>db-server-01</td>
            <td><span class="status stopped">已停止</span></td>
            <td>m3.large.8</td>
            <td>MySQL 8.0</td>
            <td>2024-01-17 14:45:00</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</body>
</html>`
          createFile('/', 'ecs_report.html', ecsHtml)
        } else if (cmd.cmd.includes('OBS') || cmd.cmd.includes('CreateBucket')) {
          const obsResult = `{
  "bucket": "my-bucket",
  "region": "cn-north-4",
  "storage_class": "STANDARD",
  "acl": "private",
  "created_at": "2024-01-20T09:00:00Z",
  "versioning": false,
  "size": 0
}`
          createFile('/', 'obs_bucket_info.json', obsResult)
        } else if (cmd.cmd.includes('VPC') || cmd.cmd.includes('ListVpcs')) {
          const vpcResult = `{
  "vpcs": [
    {
      "id": "vpc-001",
      "name": "prod-vpc",
      "cidr": "10.0.0.0/16",
      "status": "ACTIVE",
      "subnets": ["subnet-001", "subnet-002"]
    },
    {
      "id": "vpc-002",
      "name": "dev-vpc",
      "cidr": "192.168.0.0/16",
      "status": "ACTIVE",
      "subnets": ["subnet-003"]
    }
  ],
  "total": 2
}`
          createFile('/', 'vpc_config.json', vpcResult)
        } else if (cmd.cmd.includes('CES') || cmd.cmd.includes('ListAlarms')) {
          const alarmResult = `{
  "alarms": [
    {
      "id": "alarm-001",
      "name": "CPU使用率告警",
      "metric": "cpu_usage",
      "threshold": 80,
      "status": "OK"
    },
    {
      "id": "alarm-002",
      "name": "内存使用率告警",
      "metric": "memory_usage",
      "threshold": 90,
      "status": "alarm"
    }
  ]
}`
          createFile('/', 'alarm_rules.json', alarmResult)
        }
      })
    }
  }, 2000)
}

const formatTime = (date: Date) => {
  const d = new Date(date)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}
</script>

<template>
  <div :class="`mb-6 animate-fadeIn ${isUser ? '' : ''}`">
    <div :class="`flex items-center gap-2 mb-2 ${isUser ? 'flex-row-reverse' : ''}`">
      <div :class="`w-8 h-8 rounded-lg flex items-center justify-center ${isUser ? 'bg-blue-500' : 'bg-purple-500/20'}`">
        <User v-if="isUser" class="w-4 h-4 text-white" />
        <Bot v-else class="w-4 h-4 text-purple-400" />
      </div>
      <span class="text-xs font-medium text-gray-600 dark:text-gray-400">
        {{ isUser ? '你' : 'AI Shell' }}
      </span>
      <span class="text-xs text-gray-500 dark:text-gray-500 ml-auto">
        {{ formatTime(message.timestamp) }}
      </span>
    </div>

    <div :class="`${isUser ? 'ml-auto max-w-[80%]' : 'max-w-[90%]'}`">
      <div :class="`p-4 rounded-lg ${isUser ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-gray-100 border border-gray-200 dark:bg-[#1e293b] dark:border-[#334155]'}`">
        <p class="text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">
          {{ message.content }}
        </p>

        <div v-if="!isUser && responseData?.commands" class="mt-4 space-y-3">
          <div
            v-for="(cmd, idx) in responseData.commands"
            :key="idx"
            class="bg-gray-50 dark:bg-[#0d1117] rounded-lg border border-gray-200 dark:border-[#334155] overflow-hidden"
          >
            <div class="px-4 py-2 bg-yellow-500/10 border-b border-gray-200 dark:border-[#334155] flex items-center gap-2">
              <Terminal class="w-4 h-4 text-yellow-500" />
              <span class="text-xs font-medium text-yellow-500">
                待执行命令 · {{ cmd.desc }}
              </span>
            </div>

            <div class="px-4 py-3">
              <code class="text-sm text-gray-800 dark:text-gray-200 font-mono whitespace-pre-wrap break-all">
                <span v-if="cmd.cmd.startsWith('#')" class="text-gray-600 dark:text-gray-400 italic">{{ cmd.cmd }}</span>
                <template v-else>
                  <span class="text-blue-400">{{ cmd.cmd.split(' ')[0] }}</span>
                  <span class="text-gray-800 dark:text-gray-200"> {{ cmd.cmd.slice(cmd.cmd.split(' ')[0].length) }}</span>
                </template>
              </code>
            </div>

            <div v-if="!cmd.cmd.startsWith('#')" class="px-4 py-3 border-t border-gray-200 dark:border-[#334155] flex items-center gap-3">
              <div v-if="executing" class="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                <Loader2 class="w-4 h-4 animate-spin" />
                执行中...
              </div>
              <div v-else-if="executed" class="flex items-center gap-2 text-xs text-green-400">
                <CheckCircle2 class="w-4 h-4" />
                已执行
              </div>
              <template v-else>
                <button
                  class="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors"
                  @click="handleExecute"
                >
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  执行
                </button>
                <button class="flex items-center gap-1 px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-[#334155] dark:hover:bg-[#475569] dark:text-gray-300 text-xs rounded transition-colors">
                  <Code2 class="w-3 h-3" />
                  修改
                </button>
                <button class="flex items-center gap-1 px-3 py-1.5 bg-transparent hover:bg-gray-200 dark:hover:bg-[#334155] text-gray-600 dark:text-gray-400 text-xs rounded transition-colors">
                  <X class="w-3 h-3" />
                  取消
                </button>
              </template>
            </div>
          </div>
        </div>

        <div v-if="!isUser && executed" class="mt-4 bg-gray-50 dark:bg-[#0d1117] rounded-lg border border-gray-200 dark:border-[#334155] overflow-hidden">
          <div class="px-4 py-2 bg-gray-100 dark:bg-[#1e293b] border-b border-gray-200 dark:border-[#334155] flex items-center gap-2">
            <CheckCircle2 class="w-4 h-4 text-green-500" />
            <span class="text-xs text-gray-600 dark:text-gray-400">执行结果</span>
            <span class="text-xs text-gray-500 dark:text-gray-500 ml-auto">Exit code: 0</span>
          </div>
          <div class="px-4 py-3 font-mono text-sm text-gray-800 dark:text-gray-200">
            <div class="text-green-400">[OK] 命令执行成功</div>
            <div class="text-gray-600 dark:text-gray-400 mt-1">执行时间: 1.23s</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
