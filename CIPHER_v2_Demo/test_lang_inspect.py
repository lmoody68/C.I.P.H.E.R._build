from language_manager import LanguageManager
lm = LanguageManager(default_language='en')
print('current_language:', lm.current_language)
print('app_name:', lm.get('app_name'))
print('menu.main_title:', lm.get('menu.main_title'))
print('menu.option_1:', lm.get('menu.option_1'))
