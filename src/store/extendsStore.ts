import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Extension {
  id: string
  name: string
  type: 'skill' | 'mcp'
  description: string
  version: string
  author: string
  category: string
  installed: boolean
  enabled: boolean
  config: Record<string, unknown>
  updateTime: string
  detailUrl: string
}

const mockSkills: Extension[] = [
  {
    id: 'huawei-cloud-billing-scout',
    name: 'huawei-cloud-billing-scout',
    type: 'skill',
    description: 'Huawei Cloud BSS billing (not AWS/Azure/other clouds; refuses pricing quotes, real-name review, and any non-billing scope): balance, spend, attribution, reconciliation, coupons, stored-value cards, enterprise/partner billing.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud billing',
    installed: true,
    enabled: true,
    config: {},
    updateTime: '1周前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-billing-scout',
  },
  {
    id: 'huawei-cloud-find-skills',
    name: 'huawei-cloud-find-skills',
    type: 'skill',
    description: 'Invoke this skill to search, discover, browse, find and install any Huawei Cloud (华为云) agent skill. Triggers include: "华为云","华为云有什么skill","华为云相关skill","华为云agent skill 市场".',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud',
    installed: true,
    enabled: true,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-find-skills',
  },
  {
    id: 'huawei-cloud-cci-instance-management',
    name: 'huawei-cloud-cci-instance-management',
    type: 'skill',
    description: 'Huawei Cloud CCI (Cloud Container Instance) full lifecycle management using hcloud CLI. Covers Namespace, Network, Deployment, StatefulSet, Pod creation/update/delete/status, EIPPool for public IP, logs and metrics.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'cci container-instance',
    installed: false,
    enabled: false,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-cci-instance-management',
  },
  {
    id: 'huawei-cloud-flexus-l-server-openclaw-deployment',
    name: 'huawei-cloud-flexus-l-server-openclaw-deployment',
    type: 'skill',
    description: 'Create Huawei Cloud Flexus L Instance (Lightweight Server), deploy OpenClaw application platform on it, and support installation and configuration of models and channels for deployed OpenClaw instances.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud',
    installed: false,
    enabled: false,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-flexus-l-server-openclaw-deployment',
  },
  {
    id: 'huawei-cloud-obs-upload',
    name: 'huawei-cloud-obs-upload',
    type: 'skill',
    description: 'Upload local files or directories to Huawei Cloud OBS (Object Storage Service) buckets, list OBS buckets with capacity and object count, and schedule periodic uploads via crontab.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud',
    installed: true,
    enabled: true,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-obs-upload',
  },
  {
    id: 'huawei-cloud-ecs-alert',
    name: 'huawei-cloud-ecs-alert',
    type: 'skill',
    description: 'Automate batch creation and management of Huawei Cloud CES alarm rules for ECS instances using hcloud CLI v7.2.2+. Use this skill to batch create alarms with templates, update SMN notifications, query ECS metrics.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud ecs',
    installed: true,
    enabled: true,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-ecs-alert',
  },
  {
    id: 'huawei-cloud-ascend-remote-connect',
    name: 'huawei-cloud-ascend-remote-connect',
    type: 'skill',
    description: 'Provides temporary SSH remote connection for Huawei Cloud Ascend devices with dynamic host/port/user/password input (in-memory only), disk management, NPU monitoring, container management.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud ascend',
    installed: false,
    enabled: false,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-ascend-remote-connect',
  },
  {
    id: 'huawei-cloud-ges-graph',
    name: 'huawei-cloud-ges-graph',
    type: 'skill',
    description: 'Provides access guide for Huawei Cloud Graph Database GES service. Covers Cypher queries, GQL queries, schema/label management, summary info queries, graph data editing and more.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud ges',
    installed: false,
    enabled: false,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-ges-graph',
  },
  {
    id: 'huawei-cloud-sac-yolo',
    name: 'huawei-cloud-sac-yolo',
    type: 'skill',
    description: 'Deploy YOLO training platform on Huawei Cloud with GPU ECS via Terraform. Use when building or managing a YOLO GPU training environment.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud',
    installed: false,
    enabled: false,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-sac-yolo',
  },
  {
    id: 'huawei-cloud-flexus-l-server-scripts-excute',
    name: 'huawei-cloud-flexus-l-server-scripts-excute',
    type: 'skill',
    description: 'Based on Huawei Cloud COC (Cloud Operations Center) APIs for script management and remote execution. Supports creating custom scripts (Shell, Python, Bat) and batch execution on target host instances via UniAgent.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud',
    installed: false,
    enabled: false,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-flexus-l-server-scripts-excute',
  },
  {
    id: 'huawei-cloud-cce-env-assessment',
    name: 'huawei-cloud-cce-env-assessment',
    type: 'skill',
    description: 'A skill for huawei cloud container(CCE) assessment. It automatically collects metrics and configurations from containerized application environments on Huawei Cloud to generate a comprehensive assessment report.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'huawei-cloud cloud-native',
    installed: false,
    enabled: false,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-cce-env-assessment',
  },
  {
    id: 'huawei-cloud-cli-guidance',
    name: 'huawei-cloud-cli-guidance',
    type: 'skill',
    description: 'Provides guidance for Huawei Cloud KooCLI command-line tool operations. Covers KooCLI installation, IAM authentication configuration, access credential configuration, command construction, common error troubleshooting.',
    version: '1.0.0',
    author: 'Huawei Cloud',
    category: 'KooCLI Huawei Cloud',
    installed: true,
    enabled: true,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/detail/huawei-cloud-cli-guidance',
  },
]

const mockMcps: Extension[] = [
  {
    id: 'mcp-1',
    name: 'Git MCP',
    type: 'mcp',
    description: 'Git operations integration',
    version: '1.0.0',
    author: 'AI Shell Team',
    category: 'git',
    installed: true,
    enabled: true,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/skills/mcp-1',
  },
  {
    id: 'mcp-2',
    name: 'AWS CLI MCP',
    type: 'mcp',
    description: 'AWS command line interface',
    version: '1.0.0',
    author: 'AI Shell Team',
    category: 'aws',
    installed: true,
    enabled: false,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/skills/mcp-2',
  },
  {
    id: 'mcp-3',
    name: 'Docker MCP',
    type: 'mcp',
    description: 'Docker container management',
    version: '1.0.0',
    author: 'AI Shell Team',
    category: 'docker',
    installed: true,
    enabled: true,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/skills/mcp-3',
  },
  {
    id: 'mcp-4',
    name: 'Kubernetes MCP',
    type: 'mcp',
    description: 'K8s cluster management',
    version: '1.0.0',
    author: 'AI Shell Team',
    category: 'kubernetes',
    installed: false,
    enabled: false,
    config: {},
    updateTime: '6天前更新',
    detailUrl: 'https://skills.huaweicloud.com/skills/mcp-4',
  },
]

export const useExtendsStore = defineStore('extends', () => {
  const skills = ref<Extension[]>(mockSkills)
  const mcps = ref<Extension[]>(mockMcps)

  function installSkill(id: string) {
    skills.value = skills.value.map((skill) =>
      skill.id === id ? { ...skill, installed: true, enabled: true } : skill
    )
  }

  function uninstallSkill(id: string) {
    skills.value = skills.value.map((skill) =>
      skill.id === id ? { ...skill, installed: false, enabled: false } : skill
    )
  }

  function enableSkill(id: string) {
    skills.value = skills.value.map((skill) =>
      skill.id === id ? { ...skill, enabled: true } : skill
    )
  }

  function disableSkill(id: string) {
    skills.value = skills.value.map((skill) =>
      skill.id === id ? { ...skill, enabled: false } : skill
    )
  }

  function updateSkillConfig(id: string, config: Record<string, unknown>) {
    skills.value = skills.value.map((skill) =>
      skill.id === id ? { ...skill, config } : skill
    )
  }

  function updateMcpConfig(id: string, config: Record<string, unknown>) {
    mcps.value = mcps.value.map((mcp) =>
      mcp.id === id ? { ...mcp, config } : mcp
    )
  }

  return {
    skills,
    mcps,
    installSkill,
    uninstallSkill,
    enableSkill,
    disableSkill,
    updateSkillConfig,
    updateMcpConfig,
  }
})
