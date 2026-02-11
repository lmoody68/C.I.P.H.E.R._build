"""
Quick test of C.I.P.H.E.R. multi-language support
Demonstrates language switching without database dependencies
"""

from language_manager import get_language_manager, t, show_language_selector

def main():
    print("\n" + "="*60)
    print("🌍 C.I.P.H.E.R. Multi-Language Demo")
    print("="*60)
    
    # Initialize language manager
    language_mgr = get_language_manager()
    
    # Show current language
    print(f"\n📍 Current Language: {language_mgr.get_language_name()}")
    
    # Display menu in current language
    print(f"\n{t('menu.main_title')}")
    print(f"1. {t('menu.option_1')}")
    print(f"2. {t('menu.option_2')}")
    print(f"3. {t('menu.option_3')}")
    print(f"4. {t('menu.option_4')}")
    print(f"5. {t('menu.option_5')}")
    print(f"11. {t('menu.option_11')}")
    print(f"12. {t('menu.option_12')}")
    
    # Example of formatted messages
    print(f"\n{t('messages.welcome')}")
    print(f"{t('messages.found_jobs', 5)}")  # 5 jobs found
    
    # Interactive language selector
    print("\n" + "-"*60)
    print("Let's try changing the language!")
    print("-"*60)
    
    while True:
        choice = input(f"\n{t('prompts.press_enter')} (or 'lang' to change language, 'quit' to exit): ").strip().lower()
        
        if choice == 'quit':
            print(f"\n{t('messages.goodbye')}")
            break
        elif choice == 'lang':
            show_language_selector()
            # Refresh display in new language
            print(f"\n{t('menu.main_title')}")
            print(f"1. {t('menu.option_1')}")
            print(f"2. {t('menu.option_2')}")
            print(f"3. {t('menu.option_3')}")
            print(f"4. {t('menu.option_4')}")
            print(f"5. {t('menu.option_5')}")
            print(f"11. {t('menu.option_11')}")
            print(f"12. {t('menu.option_12')}")
        else:
            # Just show a translated message
            print(f"\n{t('messages.found_jobs', 42)}")
            print(f"{t('prompts.select_option')}")


if __name__ == "__main__":
    main()
