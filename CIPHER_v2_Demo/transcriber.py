"""
Multi-Language Transcriber - Voice-to-text and text-to-voice support

Handles:
- Speech recognition in 12+ languages
- Text-to-speech output
- Save transcriptions
- Translation between languages
- Integration with learning modules
"""

import speech_recognition as sr
import pyttsx3
from typing import Dict, List, Optional, Tuple
import json
from datetime import datetime
from pathlib import Path
import logging

logger = logging.getLogger(__name__)


class MultiLanguageTranscriber:
    """Transcriber supporting multiple languages for voice-to-text and text-to-voice."""
    
    # Language codes for speech recognition (Google Speech Recognition)
    SPEECH_LANGUAGES = {
        'en': 'en-US',      # English (US)
        'es': 'es-ES',      # Spanish (Spain)
        'fr': 'fr-FR',      # French
        'de': 'de-DE',      # German
        'zh': 'zh-CN',      # Chinese (Simplified)
        'ja': 'ja-JP',      # Japanese
        'ko': 'ko-KR',      # Korean
        'pt': 'pt-BR',      # Portuguese (Brazil)
        'ru': 'ru-RU',      # Russian
        'ar': 'ar-SA',      # Arabic (Saudi)
        'hi': 'hi-IN',      # Hindi (India)
        'it': 'it-IT',      # Italian
    }
    
    # Voice IDs for text-to-speech (language-specific)
    TTS_VOICES = {
        'en': 'english',
        'es': 'spanish',
        'fr': 'french',
        'de': 'german',
        'zh': 'chinese',
        'ja': 'japanese',
        'ko': 'korean',
        'pt': 'portuguese',
        'ru': 'russian',
        'ar': 'arabic',
        'hi': 'hindi',
        'it': 'italian',
    }
    
    def __init__(self, default_language: str = 'en', transcripts_dir: str = 'transcripts'):
        """
        Initialize transcriber.
        
        Args:
            default_language: Default language code
            transcripts_dir: Directory to save transcriptions
        """
        self.default_language = default_language
        self.current_language = default_language
        self.transcripts_dir = Path(transcripts_dir)
        self._ensure_transcripts_dir()

        # Lazily instantiate TTS so unit tests can patch dependencies
        self.tts_engine = None

        # Transcription history (alias preserved for compatibility)
        self.transcription_history: List[Dict] = []
        self.transcriptions = self.transcription_history
    
    def transcribe_from_microphone(
        self,
        language: str = None,
        duration: int = 5,
        prompt: str = None
    ) -> Optional[str]:
        """
        Transcribe speech from microphone.
        
        Args:
            language: Language code (uses current_language if None)
            duration: Maximum recording duration in seconds
            prompt: Prompt to display before recording
            
        Returns:
            Transcribed text or None on failure
        """
        language = language or self.current_language
        language_code = self.SPEECH_LANGUAGES.get(language, 'en-US')
        
        if prompt:
            print(f"\n{prompt}")
        
        print(f"🎤 Listening in {self._get_language_name(language)}... (speak now)")
        
        try:
            recognizer = self._create_recognizer()

            with sr.Microphone() as source:
                # Adjust for ambient noise
                recognizer.adjust_for_ambient_noise(source, duration=1)
                
                # Listen for speech
                audio = recognizer.listen(source, timeout=duration, phrase_time_limit=duration)
                
                print("⏳ Processing...")
                
                # Recognize speech using Google Speech Recognition
                text = recognizer.recognize_google(audio, language=language_code)
                
                print(f"✓ Transcribed: {text}")
                
                # Save to history
                self._save_to_history(text, language, 'microphone')
                
                return text
                
        except sr.WaitTimeoutError:
            print("⚠️ No speech detected. Please try again.")
            return None
            
        except sr.UnknownValueError:
            print("⚠️ Could not understand audio. Please speak clearly.")
            return None
            
        except sr.RequestError as e:
            print(f"⚠️ Speech recognition service error: {e}")
            logger.error(f"Speech recognition error: {e}")
            return None
        
        except Exception as e:
            print(f"⚠️ Error during transcription: {e}")
            logger.error(f"Transcription error: {e}")
            return None
    
    def transcribe_from_audio_file(
        self,
        audio_file: str,
        language: str = None
    ) -> Optional[str]:
        """
        Transcribe speech from audio file.
        
        Args:
            audio_file: Path to audio file (.wav, .flac, .aiff)
            language: Language code
            
        Returns:
            Transcribed text or None on failure
        """
        language = language or self.current_language
        language_code = self.SPEECH_LANGUAGES.get(language, 'en-US')
        
        print(f"🎧 Transcribing audio file: {audio_file}")
        
        try:
            recognizer = self._create_recognizer()

            with sr.AudioFile(audio_file) as source:
                audio = recognizer.record(source)
                
                print("⏳ Processing...")
                
                text = recognizer.recognize_google(audio, language=language_code)
                
                print(f"✓ Transcribed: {text}")
                
                # Save to history
                self._save_to_history(text, language, 'audio_file', audio_file)
                
                return text
                
        except FileNotFoundError:
            print(f"⚠️ Audio file not found: {audio_file}")
            return None
            
        except Exception as e:
            print(f"⚠️ Error transcribing audio file: {e}")
            logger.error(f"Audio file transcription error: {e}")
            return None
    
    def speak_text(
        self,
        text: str,
        language: str = None,
        save_to_file: str = None
    ) -> bool:
        """
        Convert text to speech.
        
        Args:
            text: Text to speak
            language: Language code
            save_to_file: Optional path to save audio file
            
        Returns:
            True if successful
        """
        engine = self._get_tts_engine()
        if not engine:
            print("⚠️ Text-to-speech engine not available")
            return False

        language = language or self.current_language
        
        print(f"🔊 Speaking in {self._get_language_name(language)}...")
        
        try:
            # Set voice based on language (if available)
            voices = engine.getProperty('voices')
            
            # Try to find language-specific voice
            target_voice = self.TTS_VOICES.get(language, 'english')
            for voice in voices:
                if target_voice.lower() in voice.name.lower():
                    engine.setProperty('voice', voice.id)
                    break
            
            # Speak text
            if save_to_file:
                engine.save_to_file(text, save_to_file)
                engine.runAndWait()
                print(f"✓ Audio saved to: {save_to_file}")
            else:
                engine.say(text)
                engine.runAndWait()
                print("✓ Speech complete")
            
            return True
            
        except Exception as e:
            print(f"⚠️ Error during text-to-speech: {e}")
            logger.error(f"TTS error: {e}")
            return False
    
    def translate_text(
        self,
        text: str,
        source_lang: str,
        target_lang: str
    ) -> Optional[str]:
        """
        Translate text between languages.
        
        Note: This is a placeholder. For production, integrate with:
        - Google Translate API
        - Azure Translator
        - DeepL API
        
        Args:
            text: Text to translate
            source_lang: Source language code
            target_lang: Target language code
            
        Returns:
            Translated text or None
        """
        print(f"🌐 Translation feature requires API integration")
        print(f"   From: {self._get_language_name(source_lang)}")
        print(f"   To: {self._get_language_name(target_lang)}")
        print(f"   Text: {text}")
        
        # TODO: Integrate translation API
        # For now, return original text with note
        return f"[Translation needed: {text}]"
    
    def save_transcription(
        self,
        text: str,
        filename: str = None,
        language: str = None
    ) -> str:
        """
        Save transcription to file.
        
        Args:
            text: Text to save
            filename: Output filename (auto-generated if None)
            language: Language code
            
        Returns:
            Path to saved file
        """
        language = language or self.current_language
        self._ensure_transcripts_dir()
        
        if not filename:
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"transcript_{language}_{timestamp}.txt"
        
        filepath = Path(self.transcripts_dir) / filename
        
        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(f"# Transcription\n")
                f.write(f"Transcription Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
                f.write(f"Language: {self._get_language_name(language)}\n")
                f.write(f"\n{text}\n")
            
            print(f"✓ Transcription saved: {filepath}")
            self._save_to_history(text, language, 'saved_file', str(filepath))
            return str(filepath)
            
        except Exception as e:
            print(f"⚠️ Error saving transcription: {e}")
            logger.error(f"Save error: {e}")
            return None
    
    def get_transcription_history(self) -> List[Dict]:
        """Get list of all transcriptions in current session."""
        return self.transcription_history.copy()
    
    def export_session(self, filename: str = None, format: str = 'json') -> Optional[str]:
        """
        Export transcription session history to disk.
        
        Args:
            filename: Output filename (auto-generated if None)
            format: 'json' or 'txt'
            
        Returns:
            Path to exported file or None on failure
        """
        self._ensure_transcripts_dir()
        fmt = (format or 'json').lower()
        if not filename:
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"session_export.{ 'txt' if fmt == 'txt' else 'json'}"

        filepath = Path(self.transcripts_dir) / filename

        try:
            if fmt == 'txt':
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write("# Transcription Session\n")
                    for entry in self.transcription_history:
                        f.write(f"Timestamp: {entry.get('timestamp', '')}\n")
                        f.write(f"Language: {entry.get('language', '')}\n")
                        f.write(f"Text: {entry.get('text', '')}\n")
                        f.write("-" * 40 + "\n")
            else:
                payload = {'transcriptions': self.transcription_history}
                with open(filepath, 'w', encoding='utf-8') as f:
                    json.dump(payload, f, ensure_ascii=False, indent=2)

            print(f"✓ Session exported: {filepath}")
            return str(filepath)
        except Exception as e:
            print(f"⚠️ Error exporting history: {e}")
            logger.error(f"Export error: {e}")
            return None

    def export_history(self, filename: str = None, format: str = 'json') -> Optional[str]:
        """Backward-compatible wrapper for session export."""
        return self.export_session(filename=filename, format=format)
    
    def interactive_transcription_session(self):
        """Run interactive transcription session."""
        print("\n" + "="*70)
        print("  MULTI-LANGUAGE TRANSCRIBER")
        print("="*70)
        
        while True:
            print(f"\nCurrent language: {self._get_language_name(self.current_language)}")
            print("\nOptions:")
            print("1) Transcribe from microphone")
            print("2) Transcribe from audio file")
            print("3) Text-to-speech (read aloud)")
            print("4) Change language")
            print("5) View transcription history")
            print("6) Save current session")
            print("7) Exit")
            
            choice = input("\nSelect option [1-7]: ").strip()
            
            if choice == '1':
                text = self.transcribe_from_microphone()
                if text:
                    # Ask if user wants to save
                    save = input("Save this transcription? (y/n): ").strip().lower()
                    if save == 'y':
                        self.save_transcription(text)
            
            elif choice == '2':
                filepath = input("Enter audio file path: ").strip()
                text = self.transcribe_from_audio_file(filepath)
                if text:
                    save = input("Save this transcription? (y/n): ").strip().lower()
                    if save == 'y':
                        self.save_transcription(text)
            
            elif choice == '3':
                text = input("Enter text to speak: ").strip()
                if text:
                    self.speak_text(text)
            
            elif choice == '4':
                self._select_language()
            
            elif choice == '5':
                self._show_history()
            
            elif choice == '6':
                self.export_session()
            
            elif choice == '7':
                print("\nThank you for using the transcriber!")
                break
            
            else:
                print("⚠️ Invalid option. Please try again.")
    
    def _select_language(self):
        """Display language selector."""
        print("\n--- SELECT LANGUAGE ---")
        languages = [
            ('en', 'English'),
            ('es', 'Español (Spanish)'),
            ('fr', 'Français (French)'),
            ('de', 'Deutsch (German)'),
            ('zh', '中文 (Chinese)'),
            ('ja', '日本語 (Japanese)'),
            ('ko', '한국어 (Korean)'),
            ('pt', 'Português (Portuguese)'),
            ('ru', 'Русский (Russian)'),
            ('ar', 'العربية (Arabic)'),
            ('hi', 'हिन्दी (Hindi)'),
            ('it', 'Italiano (Italian)'),
        ]
        
        for idx, (code, name) in enumerate(languages, 1):
            print(f"{idx}) {name}")
        
        try:
            choice = int(input("\nSelect language [1-12]: ").strip())
            if 1 <= choice <= len(languages):
                self.current_language = languages[choice - 1][0]
                print(f"✓ Language changed to: {languages[choice - 1][1]}")
            else:
                print("⚠️ Invalid selection")
        except ValueError:
            print("⚠️ Invalid input")
    
    def _show_history(self):
        """Display transcription history."""
        if not self.transcriptions:
            print("\nNo transcriptions in current session.")
            return
        
        print("\n--- TRANSCRIPTION HISTORY ---")
        for idx, trans in enumerate(self.transcriptions, 1):
            print(f"\n{idx}. [{trans['language']}] {trans['timestamp']}")
            print(f"   Source: {trans['source']}")
            print(f"   Text: {trans['text'][:100]}{'...' if len(trans['text']) > 100 else ''}")
    
    def _save_to_history(
        self,
        text: str,
        language: str,
        source: str,
        source_file: str = None
    ):
        """Save transcription to session history."""
        self.transcription_history.append({
            'timestamp': datetime.now().isoformat(),
            'language': language,
            'text': text,
            'source': source,
            'source_file': source_file
        })

    def _ensure_transcripts_dir(self):
        """Ensure transcripts directory exists."""
        try:
            self.transcripts_dir = Path(self.transcripts_dir)
            self.transcripts_dir.mkdir(parents=True, exist_ok=True)
        except Exception as e:
            logger.error(f"Could not create transcripts directory: {e}")
            raise

    def _create_recognizer(self):
        """Create a new speech recognizer instance (mock-friendly)."""
        return sr.Recognizer()

    def _get_tts_engine(self):
        """Lazily initialize the TTS engine (mock-friendly)."""
        if self.tts_engine:
            return self.tts_engine

        try:
            engine = pyttsx3.init()
            engine.setProperty('rate', 150)
            engine.setProperty('volume', 0.9)
            self.tts_engine = engine
            return engine
        except Exception as e:
            logger.warning(f"TTS engine initialization failed: {e}")
            self.tts_engine = None
            return None
    
    def _get_language_name(self, code: str) -> str:
        """Get language name from code."""
        names = {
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
            'it': 'Italiano',
        }
        return names.get(code, code.upper())


# Convenience functions

def transcribe_microphone(language: str = 'en', duration: int = 5) -> Optional[str]:
    """Quick transcribe from microphone."""
    transcriber = MultiLanguageTranscriber(default_language=language)
    return transcriber.transcribe_from_microphone(duration=duration)


def speak(text: str, language: str = 'en'):
    """Quick text-to-speech."""
    transcriber = MultiLanguageTranscriber(default_language=language)
    return transcriber.speak_text(text, language=language)


def run_interactive_session():
    """Run interactive transcription session."""
    transcriber = MultiLanguageTranscriber()
    transcriber.interactive_transcription_session()


if __name__ == '__main__':
    # Run interactive session when module executed directly
    run_interactive_session()
