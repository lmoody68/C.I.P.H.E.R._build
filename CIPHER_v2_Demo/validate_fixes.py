#!/usr/bin/env python3
"""Quick validation: run smoke tests and capture output to verify no deprecation warnings."""
import subprocess
import sys
import pathlib

base_dir = pathlib.Path(__file__).parent.resolve()
venv_python = base_dir.parent / '.venv' / 'Scripts' / 'python.exe'
test_file = base_dir / 'test_interactive_smoke.py'

print("Running smoke tests to verify deprecation fixes...")
print(f"Python: {venv_python}")
print(f"Test: {test_file}")
print("=" * 70)

result = subprocess.run(
    [str(venv_python), str(test_file)],
    cwd=str(base_dir),
    capture_output=True,
    text=True
)

print(result.stdout)
if result.stderr:
    print("STDERR:")
    print(result.stderr)

print("=" * 70)
if "DeprecationWarning" in result.stderr:
    print("❌ DEPRECATION WARNINGS STILL PRESENT")
    sys.exit(1)
elif result.returncode == 0:
    print("✅ ALL TESTS PASSED - NO DEPRECATION WARNINGS")
    sys.exit(0)
else:
    print(f"⚠️  TESTS FAILED WITH CODE {result.returncode}")
    sys.exit(result.returncode)
