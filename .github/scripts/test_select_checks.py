import unittest

from select_checks import JOBS, plan, select


class SelectionTests(unittest.TestCase):
    graph = {
        "packie": {"packie-routing", "packie-ipc"},
        "packie-routing": {"packie-files"},
        "packie-ipc": {"packie-core"},
        "packie-core": set(),
        "packie-files": set(),
    }

    def test_documentation_and_scenarios(self):
        docs = ["website/index.html", "docs/testing.md", "CHANGELOG.md", "changelog.d/example.md"]
        self.assertEqual(plan(docs, self.graph), (set(), ""))
        self.assertEqual(plan([*docs, "tests/scenarios/retry.json"], self.graph), ({"scenarios"}, ""))

    def test_crate_and_transitive_dependents(self):
        path = "crates/packie-files/src/lib.rs"
        jobs, args = plan([path], self.graph)
        self.assertEqual(jobs, {"rust", "scenarios"})
        self.assertEqual(args, "-p packie -p packie-files -p packie-routing")
        self.assertIn("cross", plan([path], self.graph, platform_change=True)[0])

    def test_console_and_mixed_changes(self):
        source = "console/src/App.tsx"
        self.assertEqual(plan([source], self.graph)[0], {"console"})
        self.assertEqual(plan(["console/e2e/test.ts"], self.graph)[0], {"console", "journeys"})
        jobs, _ = plan([source, "crates/packie-files/src/lib.rs"], self.graph)
        self.assertEqual(jobs, {"rust", "console", "scenarios"})
        jobs, _ = plan(["crates/packie-core/src/lib.rs"], self.graph)
        self.assertTrue({"console", "tauri", "journeys"} <= jobs)

    def test_broad_scope_for_release_and_unmapped_inputs(self):
        self.assertEqual(select(None), (JOBS, "--workspace"))
        self.assertEqual(plan([".github/workflows/ci.yml"], self.graph), (set(), ""))
        for path in ("crates/new/src/lib.rs", "crates/packie-ipc/Cargo.toml",
                     "Cargo.lock", "console/src/ipc/generated/Field.ts"):
            with self.subTest(path=path):
                self.assertEqual(plan([path], self.graph), (JOBS, "--workspace"))
