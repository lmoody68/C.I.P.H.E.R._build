import os
import builtins
import unittest

# Disable audio and point DB to a test file before importing the demo module.
os.environ.setdefault("CIPHER_ENABLE_AUDIO", "0")
os.environ.setdefault("CIPHER_DB_URL", "sqlite:///./test_cipher_sessions.db")

import cipher_demo as demo  # noqa: E402


def _run_with_inputs(func, inputs):
    """Run a callable while feeding predefined inputs."""
    iterator = iter(inputs)
    original_input = builtins.input

    def _fake_input(prompt=""):
        try:
            return next(iterator)
        except StopIteration:
            raise AssertionError("Not enough mock inputs provided")

    builtins.input = _fake_input
    try:
        func()
    finally:
        builtins.input = original_input


class InteractiveSmokeTests(unittest.TestCase):
    def setUp(self):
        # Clean out prior test data in the test DB.
        session = demo.SessionLocal()
        session.query(demo.ResolutionSession).delete()
        session.commit()
        session.close()

    def test_mock_interview_text_only(self):
        inputs = [
            "3",  # choose job role only (avoids stdin read)
            "Help Desk Analyst",  # job role
            "Answer one",
            "Answer two",
            "Answer three",
        ]
        _run_with_inputs(demo.mock_interview, inputs)

    def test_technical_flow_persists(self):
        inputs = ["My laptop will not boot"]
        _run_with_inputs(demo.ask_technical_question, inputs)
        session = demo.SessionLocal()
        try:
            count = session.query(demo.ResolutionSession).count()
        finally:
            session.close()
        self.assertGreaterEqual(count, 1)

    def test_cyber_flow_persists(self):
        inputs = ["Suspicious login alerts from overseas"]
        _run_with_inputs(demo.ask_cybersecurity_question, inputs)
        session = demo.SessionLocal()
        try:
            count = session.query(demo.ResolutionSession).count()
        finally:
            session.close()
        self.assertGreaterEqual(count, 1)

    def tearDown(self):
        # Ensure DB connection is closed cleanly between tests.
        session = demo.SessionLocal()
        session.close()


if __name__ == "__main__":
    unittest.main()
