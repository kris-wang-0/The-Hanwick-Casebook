"""Export V4 local design briefs. No credentials, model calls or third-party dependencies."""
import argparse
from graphlib import TopologicalSorter
from pathlib import Path
import json

root = Path(__file__).resolve().parent
folder = root / 'V4重构'


def read(path):
    return path.read_text(encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('role', nargs='?', help='角色编号或英文 ID')
    parser.add_argument('--check', action='store_true', help='校验本地材料、依赖及任务包')
    args = parser.parse_args()
    registry = json.loads(read(root / 'agents.yaml'))  # YAML 1.2 JSON subset
    roles = {r['number']: r for r in registry['agents']}
    tasks = {t['task_id'][3:]: t for t in json.loads(read(folder / '任务包.json'))}
    graph = {n: role['depends_on'] for n, role in roles.items()}
    order = list(TopologicalSorter(graph).static_order())
    if args.check:
        if len(roles) != 10 or set(order) != set(roles) or roles.keys() != tasks.keys():
            parser.error('角色与任务包数量或依赖不符')
        for n, role in roles.items():
            t = tasks[n]
            if not all(t[k] for k in ['acceptance', 'locked_fact', 'annotatable', 'rewrite_effect']):
                parser.error('任务字段不全 '+n)
            if t['depends_on'] != graph[n] or t['target_files'] != role['own_files']:
                parser.error('任务与注册表不一致 '+n)
            if not read(root / role['prompt_file']).strip():
                parser.error('提示词为空 '+n)
            for name in role['own_files']:
                if not (root.parent / name).is_file():
                    parser.error('缺少 '+name)
        for f in (root / registry['protocol'], root / registry['report'], folder / '执行手册.md'):
            if not f.is_file():
                parser.error('缺少 '+str(f))
        print('协作材料与依赖校验通过。分工顺序', ' → '.join(order))
        return
    if not args.role:
        for n in order:
            r = roles[n]
            print(n, r['id'], r['name'], '上游', ', '.join(graph[n]) or '基线')
        return
    n = next((n for n, role in roles.items() if args.role in (n, role['id'])), None)
    if not n:
        parser.error('无此角色，请先运行不带参数的命令')
    role = roles[n]
    print(json.dumps(dict(version=registry['version'], role=role, brief=read(root / role['prompt_file']),
                          protocol=read(root / registry['protocol']), report=registry['report'],
                          handover=read(folder / '执行手册.md'), tasks=list(tasks.values()) if n == '00' else [tasks[n]],
                          blind_test=read(folder / '盲测单.md')), ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
