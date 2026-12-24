import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
ARCHIVER = ROOT / "apps/web/scripts/archive-wird14-17-live-evidence.py"
WORKFLOW = ROOT / ".github/workflows/archive-wird-evidence-manual.yml"


class ArchiveNoopTests(unittest.TestCase):
    def test_existing_verified_archive_is_successful_noop_and_unchanged(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            dest = root / "docs/evidence/wird-14-17-nusuk-390-closeout-2026-12-24"
            dest.mkdir(parents=True)
            summary = dest / "summary.json"
            summary.write_text(json.dumps({
                "productionTeacherWaitingCapture": True,
                "sourceArtifactName": "fixture-artifact",
                "sourceArtifact": "123456",
            }), encoding="utf-8")
            sentinel = dest / "sentinel.txt"
            sentinel.write_text("preserve-me\n", encoding="utf-8")
            before = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in dest.iterdir()}

            result = subprocess.run(
                [sys.executable, str(ARCHIVER)],
                cwd=root,
                capture_output=True,
                text=True,
                check=False,
            )

            after = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in dest.iterdir()}
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn("Evidence archive already exists", result.stdout)
            self.assertEqual(after, before)

    def test_workflow_passes_metadata_between_steps_explicitly(self):
        source = WORKFLOW.read_text(encoding="utf-8")
        self.assertIn("id: source", source)
        for key in ("source_run_id", "source_artifact_id", "source_artifact_name"):
            self.assertIn(f'echo "{key}=', source)
            self.assertIn(f"steps.source.outputs.{key}", source)
        self.assertNotIn('test -n "$source_artifact_id"\n          echo', source)
        self.assertNotIn("git push", source)
        self.assertNotIn("contents: write", source)


if __name__ == "__main__":
    unittest.main()
