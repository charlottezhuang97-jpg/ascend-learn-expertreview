"""Count the actual UTF-8 submission, normalizing CRLF to LF."""
import argparse
from pathlib import Path

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('file', type=Path)
p.add_argument('--main-limit', type=int, default=4000)
p.add_argument('--attitude-limit', type=int, default=1000)
p.add_argument('--total-limit', type=int)
p.add_argument('--attitude-only', action='store_true')
a = p.parse_args()
s = a.file.read_text(encoding='utf-8-sig')
lines = s.splitlines(keepends=True)
heads = [i for i, line in enumerate(lines) if line.strip() == '劳动态度自评']
if len(heads) > 1:
    p.error('劳动态度自评标题重复')
at = sum(map(len, lines[:heads[0]])) if heads else len(s)
if a.attitude_only:
    at = 0
main, attitude = s[:at].rstrip('\n') if at < len(s) else s, s[at:]
exceeded = False
for name, part, limit in [('绩效', main, a.main_limit),
                         ('劳动态度', attitude, a.attitude_limit),
                         ('合计', s, a.total_limit)]:
    if not part:
        continue
    over = limit is not None and len(part) > limit
    exceeded |= over
    result = f'，超出{len(part)-limit}字符' if over else ''
    print(f'{name} {len(part)}字符{result}')
raise SystemExit(int(exceeded))
