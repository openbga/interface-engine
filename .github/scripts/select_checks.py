"""Select CI jobs from the diff between the PR base and the tested merge tree."""
import argparse
from pathlib import Path
import re
import subprocess
import tomllib

JOBS = {"rust", "cross", "console", "journeys", "tauri", "scenarios"}


def plan(paths, graph, platform_change=False):
    """Return job flags and the Linux Cargo scope. Unknown impact runs everything."""
    jobs, packages = set(), set()
    for path in paths:
        if path.startswith((
            "docs/", "website/", "changelog.d/", ".github/ISSUE_TEMPLATE/",
            ".github/workflows/", ".github/scripts/",
        )):
            continue
        if "/" not in path and path.endswith(".md"):
            continue
        if path.startswith("tests/scenarios/"):
            jobs.add("scenarios")
        elif path.startswith("console/src-tauri/"):
            jobs.add("tauri")
        elif path.startswith(("console/src/ipc/", "console/src/api/ipc/")):
            return JOBS, "--workspace"
        elif path.startswith("console/"):
            jobs.add("console")
            if not path.startswith(("console/src/", "console/help/")):
                jobs.add("journeys")
        elif path.startswith("crates/") and Path(path).name != "Cargo.toml":
            package = path.split("/")[1]
            if package not in graph or package in {"packie-audit", "packie-backup", "packie-store"}:
                return JOBS, "--workspace"
            packages.add(package)
            jobs.update(("rust", "scenarios"))
        else:
            return JOBS, "--workspace"

    # Cargo.lock includes test and build dependencies, including indirect consumers
    # of shared wire types. The Tauri shell lives in a separate Cargo workspace.
    if platform_change or packages & {"packie", "packie-host", "packie-transport", "packie-ipc"}:
        jobs.add("cross")
    while callers := {p for p, deps in graph.items() if deps & packages} - packages:
        packages.update(callers)
    if "packie-ipc" in packages:
        jobs.update(("tauri", "console", "journeys"))
    if not all(re.fullmatch(r"packie[-a-z0-9]*", name) for name in packages):
        raise ValueError("Unexpected workspace package name")
    return jobs, " ".join(f"-p {name}" for name in sorted(packages))


def select(base):
    if not base:
        return JOBS, "--workspace"
    args = ["git", "diff", "--no-renames", "--no-ext-diff", "--no-textconv"]
    changes = subprocess.check_output([*args, "--name-only", "-z", base, "HEAD", "--"])
    paths = changes.decode().split("\0")[:-1]
    # Inspect old and new files, including edits inside an unchanged cfg block.
    platform = False
    for path in paths:
        if not path.startswith("crates/") or not path.endswith(".rs"):
            continue
        for ref in (base, "HEAD"):
            source = subprocess.run(["git", "show", f"{ref}:{path}"], capture_output=True)
            if source.returncode or re.search(
                rb"\b(windows|unix|target_os|target_family|target_arch|target_env|target_vendor)\b",
                source.stdout,
            ):
                platform = True
                break
        if platform:
            break
    graph = {
        p["name"]: {dep.split()[0] for dep in p.get("dependencies", [])}
        for p in tomllib.loads(Path("Cargo.lock").read_text())["package"] if "source" not in p
    }
    return plan(paths, graph, platform)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", help="Omit for the complete release gate")
    jobs, cargo_args = select(parser.parse_args().base)
    for name in sorted(JOBS):
        print(f"{name}={str(name in jobs).lower()}")
    print(f"cargo_args={cargo_args}")
