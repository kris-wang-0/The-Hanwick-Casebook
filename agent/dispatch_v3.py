"""Inspect the local team, export a role brief, or verify the release records."""
from argparse import ArgumentParser
from collections import Counter
from pathlib import Path
import json

try:
    import yaml
except ImportError:
    raise SystemExit("读取角色配置需要 PyYAML。可运行 python -m pip install PyYAML")

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def records(folder):
    return {p.stem: json.loads(read(p)) for p in sorted((ROOT / folder).glob("*.json"))}


def role_number(role):
    return Path(role["prompt_file"]).stem.split("-")[0]


def check_release(config, roles, tasks, plans, reviews):
    def require(condition, reason):
        if not condition:
            raise SystemExit(reason)

    require(len(roles) == len(config["agents"]) == 7, "角色配置有遗漏或重复")
    require(tasks.keys() == plans.keys() == roles.keys() - {"00"}, "任务或方案缺少角色")
    by_id = {v["id"]: k for k, v in roles.items()}
    require(len(by_id) == len(roles), "角色标识重复")
    for role in roles.values():
        require(read(role["prompt_file"]).strip(), "角色文件为空")
        require(set(role["depends_on"]) <= by_id.keys(), "上游角色缺失")
    require((ROOT / config["report"]).is_file() and read(config["protocol"]), "缺少报告或协议")
    priorities = Counter()
    assigned = {}
    for number, items in tasks.items():
        for item in items:
            code = item["task_id"]
            require(code not in assigned and item["owner"].startswith(number + "-"), code + " 分工冲突")
            require(code.startswith(item["priority"] + "-") and item["acceptance"], code + " 缺少验收信息")
            assigned[code] = number
            priorities[item["priority"]] += 1
    require(priorities == {"A": 5, "B": 4, "C": 7}, "V3 任务数量不符")
    covered = set()
    for number, entries in plans.items():
        for plan in entries:
            code = plan["task_id"]
            require(code in assigned and plan["status"] == "landed", code + " 尚未落地或缺少任务")
            require(plan["player_visibility"] and plan["acceptance"], code + " 缺少用户反馈或验收说明")
            if number == assigned[code]:
                covered.add(code)
    require(covered == assigned.keys(), "主责方案不完整")
    expected = {(by_id[c["reviewer"]], by_id[c["reviewed"]])
                for step in config["workflow"] for c in step.get("channels", [])}
    require(len(expected) == 6 and expected == {(b, a) for a, b in expected}, "缺少双向互审配置")
    for a, b in expected:
        review = reviews.get(a + "-" + b)
        require(review and review["reviewer"].startswith(a + "-") and review["reviewed"].startswith(b + "-")
                and review["result"] == "通过" and review["checks"], f"待复核 {a} → {b}")
    print("V3 协作记录完整。7 个角色，16 项任务，3 组双向互审。")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("role", nargs="?", help="角色编号或注册标识")
    parser.add_argument("--check", action="store_true", help="校验 V3.0.0 交付记录")
    args = parser.parse_args()
    config = yaml.safe_load(read("agents-v3.yaml"))
    roles = {role_number(v): v for v in config["agents"]}
    tasks, plans, reviews = map(records, ("任务包", "方案", "互审"))
    if args.check:
        return check_release(config, roles, tasks, plans, reviews)
    if not args.role:
        for number, role in roles.items():
            codes = " ".join(row["task_id"] for row in tasks.get(number, []))
            print(number, role["id"], role["name"], codes)
        return
    number = next((k for k, v in roles.items() if args.role in (k, v["id"])), None)
    if number is None:
        parser.error("未找到对应角色。省略编号可查看角色列表。")
    role = roles[number]
    selected = set(tasks) if number == "00" else {number}
    packet = {
        "version": config["version"], "role": role, "brief": read(role["prompt_file"]),
        "protocol": read(config["protocol"]), "interfaces": read("接口.md"),
        "report_relative_to_agent": config["report"],
        "tasks": [row for k in sorted(selected) for row in tasks[k]],
        "plans": [row for k in sorted(selected) for row in plans[k]],
        "reviews": [v for k, v in reviews.items() if selected.intersection(k.split("-"))],
        "handover": read("执行手册/02-V3优化执行手册.md"),
    }
    print(json.dumps(packet, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
