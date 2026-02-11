"""
Automated test to verify all translation keys across all 12 languages.
Checks that critical keys exist in each language file.
"""

import sys
import io

# Set UTF-8 encoding for output
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

from language_manager import LanguageManager

# Keys that MUST exist in all translation files
REQUIRED_KEYS = [
    'menu.main_title',
    'menu.option_1',
    'menu.option_2',
    'menu.option_3',
    'menu.option_4',
    'menu.option_5',
    'menu.option_11',
    'menu.option_12',
    'prompts.select_option',
    'prompts.press_enter',
    'messages.welcome',
    'messages.found_jobs',
    'messages.goodbye',
    'messages.language_changed',
]

def test_language(language_code, language_name):
    """Test a single language for all required keys."""
    print(f"\n{'='*60}")
    print(f"Testing: {language_name} ({language_code})")
    print(f"{'='*60}")
    
    lm = LanguageManager(default_language=language_code)
    lm.load_language(language_code)
    
    missing_keys = []
    found_keys = []
    
    for key in REQUIRED_KEYS:
        result = lm.get(key)
        if result.startswith('[') and result.endswith(']'):
            # This is a missing key (returns [key.name])
            missing_keys.append(key)
            print(f"  X MISSING: {key}")
        else:
            found_keys.append(key)
            print(f"  OK: {key} = '{result[:50]}{'...' if len(result) > 50 else ''}'")
    
    return missing_keys, found_keys


def main():
    """Test all 12 languages."""
    print("\n" + "="*60)
    print("C.I.P.H.E.R. TRANSLATION COMPLETENESS TEST")
    print("="*60)
    print(f"\nChecking {len(REQUIRED_KEYS)} required keys across 12 languages...\n")
    
    languages = {
        'en': 'English',
        'es': 'Español',
        'fr': 'Français',
        'de': 'Deutsch',
        'zh': '中文',
        'ja': '日本語',
        'ko': '한국어',
        'pt': 'Português',
        'ru': 'Русский',
        'ar': 'العربية',
        'hi': 'हिन्दी',
        'it': 'Italiano'
    }
    
    all_results = {}
    total_missing = 0
    
    for code, name in languages.items():
        missing, found = test_language(code, name)
        all_results[code] = {
            'name': name,
            'missing': missing,
            'found': found
        }
        total_missing += len(missing)
    
    # Summary report
    print("\n" + "="*60)
    print("SUMMARY REPORT")
    print("="*60)
    
    for code, results in all_results.items():
        missing_count = len(results['missing'])
        found_count = len(results['found'])
        total = missing_count + found_count
        percentage = (found_count / total * 100) if total > 0 else 0
        
        status = "COMPLETE" if missing_count == 0 else f"{missing_count} MISSING"
        print(f"\n{results['name']:15} ({code}): {found_count}/{total} keys ({percentage:.1f}%) - {status}")
        
        if results['missing']:
            print(f"  Missing keys: {', '.join(results['missing'])}")
    
    print("\n" + "="*60)
    if total_missing == 0:
        print("SUCCESS! All translation keys present in all languages!")
        print("="*60)
        return 0
    else:
        print(f"INCOMPLETE: {total_missing} total missing keys across all languages")
        print("="*60)
        return 1


if __name__ == "__main__":
    sys.exit(main())
