#!/usr/bin/env python3
"""Test cipher_demo.py with the job scraper integration using mock input."""

import sys
import io
from unittest.mock import patch

# Mock input values
test_inputs = [
    '5',                      # Select Option 5
    'Help desk analyst',      # Job title
    'St. Louis, MO',         # Location
    '8'                      # Quit
]

print('Testing cipher_demo with Job Intelligence Option...')
print('=' * 70)

# Simulate user input
mock_input = iter(test_inputs).__next__
input_calls = []

def track_input(prompt=''):
    value = mock_input()
    input_calls.append((prompt, value))
    print(f'[INPUT] {prompt} -> {value}')
    return value

try:
    with patch('builtins.input', side_effect=track_input):
        import cipher_demo
        # Run main menu (will process our mock inputs)
        cipher_demo.main_menu()
except SystemExit:
    # Expected when user selects quit
    pass
except Exception as e:
    print(f'Error: {e}')
    import traceback
    traceback.print_exc()

print('=' * 70)
print(f'Test completed! Processed {len(input_calls)} inputs')
