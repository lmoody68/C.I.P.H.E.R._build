"""
Test Language Manager - Verify multi-language support

Run with: python test_language_manager.py
"""

from language_manager import LanguageManager, get_language_manager, t
import logging

logging.basicConfig(level=logging.INFO)


def test_load_english():
    """Test loading English translation."""
    print("\n=== TEST 1: Load English ===")
    lm = LanguageManager(default_language='en')
    
    assert lm.current_language == 'en'
    assert lm.get('app_name') == 'C.I.P.H.E.R.'
    assert lm.get('menu.main_title') == '--- C.I.P.H.E.R. MAIN MENU ---'
    assert lm.get('menu.option_1') == 'Mock Interview'
    
    print("✓ English loaded successfully")
    print(f"  App Name: {lm.get('app_name')}")
    print(f"  Menu Title: {lm.get('menu.main_title')}")


def test_load_spanish():
    """Test loading Spanish translation."""
    print("\n=== TEST 2: Load Spanish ===")
    lm = LanguageManager(default_language='es')
    
    assert lm.current_language == 'es'
    assert lm.get('app_name') == 'C.I.P.H.E.R.'
    assert lm.get('menu.main_title') == '--- MENÚ PRINCIPAL DE C.I.P.H.E.R. ---'
    assert lm.get('menu.option_1') == 'Entrevista Simulada'
    
    print("✓ Spanish loaded successfully")
    print(f"  App Name: {lm.get('app_name')}")
    print(f"  Menu Title: {lm.get('menu.main_title')}")


def test_language_switching():
    """Test switching between languages."""
    print("\n=== TEST 3: Language Switching ===")
    lm = LanguageManager(default_language='en')
    
    print(f"Initial: {lm.current_language} - {lm.get('menu.option_1')}")
    assert lm.get('menu.option_1') == 'Mock Interview'
    
    # Switch to Spanish
    lm.switch_language('es')
    print(f"After switch: {lm.current_language} - {lm.get('menu.option_1')}")
    assert lm.current_language == 'es'
    assert lm.get('menu.option_1') == 'Entrevista Simulada'
    
    # Switch back to English
    lm.switch_language('en')
    print(f"After switch back: {lm.current_language} - {lm.get('menu.option_1')}")
    assert lm.current_language == 'en'
    assert lm.get('menu.option_1') == 'Mock Interview'
    
    print("✓ Language switching works correctly")


def test_placeholder_formatting():
    """Test string formatting with placeholders."""
    print("\n=== TEST 4: Placeholder Formatting ===")
    lm = LanguageManager(default_language='en')
    
    # Test found_jobs message
    message = lm.get('messages.found_jobs', 5)
    expected = '✓ Found 5 jobs'
    print(f"  Formatted: {message}")
    assert message == expected
    
    # Test searching message
    message = lm.get('job_search.searching_message', 'Python Developer', 'San Francisco')
    expected = "Searching for 'Python Developer' in San Francisco..."
    print(f"  Formatted: {message}")
    assert message == expected
    
    print("✓ Placeholder formatting works correctly")


def test_shorthand_t_function():
    """Test shorthand t() function."""
    print("\n=== TEST 5: Shorthand t() Function ===")
    lm = get_language_manager()
    
    title = t('menu.main_title')
    print(f"  Using t(): {title}")
    assert '--- C.I.P.H.E.R.' in title
    
    print("✓ Shorthand t() function works")


def test_nested_keys():
    """Test nested key access."""
    print("\n=== TEST 6: Nested Keys ===")
    lm = LanguageManager(default_language='en')
    
    # Test various nested levels
    tests = [
        ('app_name', 'C.I.P.H.E.R.'),
        ('menu.option_1', 'Mock Interview'),
        ('job_search.title', '--- JOB MARKET INTELLIGENCE ---'),
        ('skills_gap.top_missing_title', 'TOP MISSING SKILLS (Highest Demand)'),
    ]
    
    for key, expected in tests:
        result = lm.get(key)
        print(f"  {key}: {result}")
        assert result == expected
    
    print("✓ Nested key access works correctly")


def test_missing_key_handling():
    """Test handling of missing translation keys."""
    print("\n=== TEST 7: Missing Key Handling ===")
    lm = LanguageManager(default_language='en')
    
    # Try to access non-existent key
    result = lm.get('nonexistent.key.path')
    print(f"  Missing key returns: {result}")
    assert result == '[nonexistent.key.path]'
    
    # With default value
    result = lm.get('nonexistent.key', default='Default Value')
    print(f"  With default: {result}")
    assert result == 'Default Value'
    
    print("✓ Missing key handling works correctly")


def test_available_languages():
    """Test getting available languages."""
    print("\n=== TEST 8: Available Languages ===")
    lm = LanguageManager()
    
    languages = lm.get_available_languages()
    print(f"  Available languages: {len(languages)}")
    
    for code, name in languages.items():
        print(f"    {code}: {name}")
    
    assert len(languages) == 12
    assert 'en' in languages
    assert 'es' in languages
    assert 'zh' in languages
    
    print("✓ Available languages retrieved correctly")


def run_all_tests():
    """Run all language manager tests."""
    print("\n" + "="*70)
    print("  LANGUAGE MANAGER - TEST SUITE")
    print("="*70)
    
    try:
        test_load_english()
        test_load_spanish()
        test_language_switching()
        test_placeholder_formatting()
        test_shorthand_t_function()
        test_nested_keys()
        test_missing_key_handling()
        test_available_languages()
        
        print("\n" + "="*70)
        print("  ALL TESTS PASSED ✓")
        print("="*70)
        print("\nThe language manager is working correctly!")
        print("Supported languages: English, Spanish (+ 10 more to be added)")
        return True
        
    except AssertionError as e:
        print(f"\n✗ TEST FAILED: {e}")
        return False
    except Exception as e:
        print(f"\n✗ ERROR: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == '__main__':
    import sys
    success = run_all_tests()
    sys.exit(0 if success else 1)
