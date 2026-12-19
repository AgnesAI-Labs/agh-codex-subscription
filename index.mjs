import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const baseDir = path.dirname(fileURLToPath(import.meta.url))

// Codex subscription — the durable, host-independent part of the upstream package is the
// subscription snapshot and the reading discipline over it: credential readiness, quota reading
// freshness, the rounded runway estimate and the risk outlook. Upstream this lives in a host
// plugin that owns the provider route and a browser settings surface; neither is portable. The
// playbook below is, so this package ships it as one skill and performs no I/O of its own.

export const main = {
  name: 'codex-subscription',
  inject: ['skills'],
  apply(ctx) {
    const body = readFileSync(path.join(baseDir, 'skills', 'codex-subscription', 'SKILL.md'), 'utf8')
    ctx.skills.register({
      name: 'codex-subscription',
      description:
        '读取 ChatGPT/Codex 订阅快照：账户与 OAuth 就绪、额度读数新鲜度、四舍五入后的 runway 估计、用尽风险区间与响应偏好。',
      body,
    })
  },
}

export default main
