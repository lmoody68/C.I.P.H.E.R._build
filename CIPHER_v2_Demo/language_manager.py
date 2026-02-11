"""
Language Manager - Multi-language support for C.I.P.H.E.R.

Handles:
- Loading translation files
- Runtime language switching
- String formatting with placeholders
- Language persistence
"""

import json
import os
from typing import Dict, Any, Optional
from pathlib import Path
import logging

logger = logging.getLogger(__name__)


class LanguageManager:
    """Manager for multi-language support."""
    
    # Available languages
    LANGUAGES = {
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
    
    def __init__(self, default_language: str = 'en', translations_dir: str = 'translations'):
        """
        Initialize language manager.
        
        Args:
            default_language: Default language code (e.g., 'en')
            translations_dir: Directory containing translation JSON files
        """
        self.translations_dir = Path(translations_dir)
        self.current_language = default_language
        self.translations: Dict[str, Any] = {}
        self.config_file = Path('user_config.json')
        
        # Load saved language preference
        self._load_preference()
        
        # Load translation file
        self.load_language(self.current_language)
    
    def load_language(self, language_code: str) -> bool:
        """
        Load translation file for specified language.
        
        Args:
            language_code: Language code (e.g., 'en', 'es')
            
        Returns:
            True if successful, False otherwise
        """
        if language_code not in self.LANGUAGES:
            logger.warning(f"Unsupported language: {language_code}. Using default.")
            language_code = 'en'
        
        translation_file = self.translations_dir / f'{language_code}.json'
        
        try:
            with open(translation_file, 'r', encoding='utf-8') as f:
                self.translations = json.load(f)
            
            self.current_language = language_code
            logger.info(f"Loaded language: {self.LANGUAGES[language_code]}")
            return True
            
        except FileNotFoundError:
            logger.error(f"Translation file not found: {translation_file}")
            if language_code != 'en':
                # Fallback to English
                return self.load_language('en')
            return False
            
        except json.JSONDecodeError as e:
            logger.error(f"Invalid JSON in translation file: {e}")
            return False
    
    def switch_language(self, language_code: str) -> bool:
        """
        Switch to a different language.
        
        Args:
            language_code: Target language code
            
        Returns:
            True if successful
        """
        if self.load_language(language_code):
            self._save_preference()
            return True
        return False
    
    def get(self, key: str, *args, default: str = None) -> str:
        """
        Get translated string by key.
        
        Supports nested keys using dot notation (e.g., 'menu.main_title')
        Supports placeholder formatting with positional arguments.
        
        Args:
            key: Translation key (dot notation for nested keys)
            *args: Arguments for placeholder formatting
            default: Default value if key not found
            
        Returns:
            Translated string
        """
        # Navigate nested dict
        keys = key.split('.')
        value = self.translations
        
        try:
            for k in keys:
                value = value[k]
            
            # Format with placeholders if args provided
            if args:
                value = value.format(*args)
            
            return value
            
        except (KeyError, TypeError):
            if default:
                return default
            logger.warning(f"Translation key not found: {key}")
            return f"[{key}]"
    
    def t(self, key: str, *args, **kwargs) -> str:
        """Shorthand for get()."""
        return self.get(key, *args, **kwargs)
    
    def get_language_name(self, code: str = None) -> str:
        """Get language name for given code (or current language)."""
        code = code or self.current_language
        return self.LANGUAGES.get(code, 'Unknown')
    
    def get_available_languages(self) -> Dict[str, str]:
        """Get dictionary of available language codes and names."""
        return self.LANGUAGES.copy()
    
    def show_language_selector(self) -> Optional[str]:
        """
        Display language selector menu and return selected language code.
        
        Returns:
            Selected language code or None if cancelled
        """
        print(f"\n{self.t('language_selector.title')}")
        print(f"\n{self.t('language_selector.current', self.get_language_name())}\n")
        
        languages_list = [
            ('en', self.t('language_selector.option_1')),
            ('es', self.t('language_selector.option_2')),
            ('fr', self.t('language_selector.option_3')),
            ('de', self.t('language_selector.option_4')),
            ('zh', self.t('language_selector.option_5')),
            ('ja', self.t('language_selector.option_6')),
            ('ko', self.t('language_selector.option_7')),
            ('pt', self.t('language_selector.option_8')),
            ('ru', self.t('language_selector.option_9')),
            ('ar', self.t('language_selector.option_10')),
            ('hi', self.t('language_selector.option_11')),
            ('it', self.t('language_selector.option_12')),
        ]
        
        for idx, (code, name) in enumerate(languages_list, 1):
            print(f"{idx}) {name}")
        
        try:
            choice = input(f"\n{self.t('language_selector.select')} ").strip()
            choice_num = int(choice)
            
            if 1 <= choice_num <= len(languages_list):
                selected_code = languages_list[choice_num - 1][0]
                return selected_code
            else:
                print(self.t('messages.error', 'Invalid selection'))
                return None
                
        except (ValueError, KeyboardInterrupt):
            return None
    
    def _load_preference(self):
        """Load saved language preference from config file."""
        if self.config_file.exists():
            try:
                with open(self.config_file, 'r', encoding='utf-8') as f:
                    config = json.load(f)
                    self.current_language = config.get('language', 'en')
                    logger.info(f"Loaded language preference: {self.current_language}")
            except (json.JSONDecodeError, IOError) as e:
                logger.warning(f"Could not load language preference: {e}")
    
    def _save_preference(self):
        """Save language preference to config file."""
        try:
            # Load existing config or create new
            config = {}
            if self.config_file.exists():
                with open(self.config_file, 'r', encoding='utf-8') as f:
                    config = json.load(f)
            
            # Update language
            config['language'] = self.current_language
            
            # Save
            with open(self.config_file, 'w', encoding='utf-8') as f:
                json.dump(config, f, ensure_ascii=False, indent=2)
            
            logger.info(f"Saved language preference: {self.current_language}")
            
        except IOError as e:
            logger.warning(f"Could not save language preference: {e}")


# Global instance
_language_manager = None


def get_language_manager() -> LanguageManager:
    """Get global language manager instance."""
    global _language_manager
    if _language_manager is None:
        _language_manager = LanguageManager()
    return _language_manager


def t(key: str, *args, **kwargs) -> str:
    """Shorthand for translation (module-level)."""
    return get_language_manager().get(key, *args, **kwargs)


def switch_language(language_code: str) -> bool:
    """Switch to a different language (module-level)."""
    return get_language_manager().switch_language(language_code)


def show_language_selector() -> bool:
    """Show language selector and switch if user selects."""
    lm = get_language_manager()
    selected = lm.show_language_selector()
    
    if selected and selected != lm.current_language:
        if lm.switch_language(selected):
            print(f"\n{lm.t('messages.language_changed', lm.get_language_name())}")
            return True
    
    return False
