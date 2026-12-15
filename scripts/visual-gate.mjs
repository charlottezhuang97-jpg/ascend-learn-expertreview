import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const config = JSON.parse(readFileSync(new URL('../design-system/visual-gate.json', import.meta.url)));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const nonempty = value => typeof value === 'string' && value.trim().length > 0;

function requireEvidence(condition, message) {
  if (!condition) throw new Error(message);
}

function verifyFile(artifact, directory, label) {
  requireEvidence(nonempty(artifact?.file) && /^[a-f0-9]{64}$/.test(artifact.sha256 ?? ''), label + '缺少文件或 SHA-256');
  const bytes = readFileSync(resolve(directory, artifact.file));
  requireEvidence(bytes.length > 0 && digest(bytes) === artifact.sha256, label + '为空或已变动');
}

function verifyReport(report, reportDirectory, patchDigest, requestedScenes) {
  requireEvidence(report.patchSha256 === patchDigest, '补丁与验收记录不匹配');
  requireEvidence(report.decision === 'approved' && nonempty(report.approval), '缺少对本版改动的明确验收');
  for (const key of requestedScenes) {
    const scene = config.scenes[key];
    requireEvidence(scene, '未定义场景 ' + key);
    const review = report.scenes?.[key];
    requireEvidence(nonempty(review?.baseline?.approval), scene.name + '缺少用户确认的基线');
    verifyFile(review.baseline, reportDirectory, scene.name + '基线');
    for (const viewport of Object.keys(config.viewports)) {
      const evidence = review.viewports?.[viewport];
      const label = scene.name + ' ' + viewport + ' ';
      verifyFile(evidence?.screenshot, reportDirectory, label + '截图');
      requireEvidence(nonempty(evidence.route), label + '缺少验证入口');
      for (const check of [...Object.keys(config.common), ...Object.keys(scene.checks)]) {
        const result = evidence.checks?.[check];
        requireEvidence(result?.passed === true && nonempty(result.observation), label + '未通过 ' + check);
      }
    }
  }
}

function gitApply(patch, checkOnly) {
  const args = checkOnly ? ['apply', '--check', '-'] : ['apply', '-'];
  const result = spawnSync('git', args, { cwd: new URL('..', import.meta.url), input: patch, encoding: 'utf8' });
  requireEvidence(result.status === 0, result.stderr?.trim() || result.error?.message || '本地补丁检查失败');
}

try {
  const [mode, patchPath, reportPath, ...scenes] = process.argv.slice(2);
  requireEvidence(['check', 'apply'].includes(mode) && patchPath && reportPath && scenes.length, '用法：node scripts/visual-gate.mjs <check|apply> <patch> <report.json> <scene>...');
  const patch = readFileSync(patchPath);
  const report = JSON.parse(readFileSync(reportPath));
  verifyReport(report, dirname(resolve(reportPath)), digest(patch), scenes);
  gitApply(patch, true);
  if (mode === 'apply') gitApply(patch, false);
  console.log(mode === 'apply' ? '视觉门禁通过，已合入本地主工作区。' : '视觉门禁通过，补丁可合入本地主工作区。');
} catch (error) {
  console.error('视觉门禁未通过。' + error.message);
  process.exitCode = 1;
}
