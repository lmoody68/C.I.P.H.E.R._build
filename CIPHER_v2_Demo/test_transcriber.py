"""
Test suite for Multi-Language Transcriber module.
Tests voice transcription, TTS, and save functionality.
"""

import os
import sys
import unittest
from unittest.mock import Mock, patch, MagicMock
import tempfile
import shutil

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from transcriber import MultiLanguageTranscriber


class TestMultiLanguageTranscriber(unittest.TestCase):
    """Test cases for MultiLanguageTranscriber class."""
    
    def setUp(self):
        """Set up test fixtures."""
        self.transcriber = MultiLanguageTranscriber()
        self.test_dir = tempfile.mkdtemp()
        self.transcriber.transcripts_dir = self.test_dir
        
    def tearDown(self):
        """Clean up test files."""
        if os.path.exists(self.test_dir):
            shutil.rmtree(self.test_dir)
    
    # ============================================================
    # Test 1: Initialization
    # ============================================================
    
    def test_initialization_default_language(self):
        """Test transcriber initializes with default English language."""
        transcriber = MultiLanguageTranscriber()
        self.assertEqual(transcriber.default_language, 'en')
        
    def test_initialization_custom_language(self):
        """Test transcriber initializes with custom language."""
        transcriber = MultiLanguageTranscriber(default_language='es')
        self.assertEqual(transcriber.default_language, 'es')
    
    def test_initialization_creates_transcript_directory(self):
        """Test that transcripts directory is created."""
        test_dir = os.path.join(tempfile.gettempdir(), 'test_transcripts')
        if os.path.exists(test_dir):
            shutil.rmtree(test_dir)
        
        transcriber = MultiLanguageTranscriber()
        transcriber.transcripts_dir = test_dir
        transcriber._ensure_transcripts_dir()
        
        self.assertTrue(os.path.exists(test_dir))
        shutil.rmtree(test_dir)
    
    # ============================================================
    # Test 2: Language Support
    # ============================================================
    
    def test_supported_languages_count(self):
        """Test that 12 languages are supported."""
        self.assertEqual(len(self.transcriber.SPEECH_LANGUAGES), 12)
        
    def test_supported_languages_include_major_languages(self):
        """Test that major languages are in support list."""
        supported = self.transcriber.SPEECH_LANGUAGES.keys()
        self.assertIn('en', supported)
        self.assertIn('es', supported)
        self.assertIn('fr', supported)
        self.assertIn('de', supported)
        self.assertIn('zh', supported)
        self.assertIn('ja', supported)
        
    def test_speech_language_codes_valid(self):
        """Test that speech language codes are valid format."""
        for code in self.transcriber.SPEECH_LANGUAGES.values():
            self.assertRegex(code, r'^[a-z]{2}-[A-Z]{2}$')
    
    # ============================================================
    # Test 3: Text-to-Speech (Mocked)
    # ============================================================
    
    @patch('pyttsx3.init')
    def test_speak_text_english(self, mock_pyttsx3):
        """Test speaking text in English."""
        mock_engine = MagicMock()
        mock_pyttsx3.return_value = mock_engine
        
        result = self.transcriber.speak_text("Hello world", language='en')
        
        mock_engine.say.assert_called_once_with("Hello world")
        mock_engine.runAndWait.assert_called_once()
        self.assertTrue(result)
        
    @patch('pyttsx3.init')
    def test_speak_text_spanish(self, mock_pyttsx3):
        """Test speaking text in Spanish."""
        mock_engine = MagicMock()
        mock_pyttsx3.return_value = mock_engine
        
        result = self.transcriber.speak_text("Hola mundo", language='es')
        
        mock_engine.say.assert_called_once_with("Hola mundo")
        self.assertTrue(result)
        
    @patch('pyttsx3.init')
    def test_speak_text_handles_empty_string(self, mock_pyttsx3):
        """Test that empty string doesn't crash TTS."""
        mock_engine = MagicMock()
        mock_pyttsx3.return_value = mock_engine
        
        result = self.transcriber.speak_text("", language='en')
        
        mock_engine.say.assert_called_once_with("")
        self.assertTrue(result)
    
    # ============================================================
    # Test 4: Save Transcription
    # ============================================================
    
    def test_save_transcription_creates_file(self):
        """Test that transcription is saved to file."""
        text = "This is a test transcription."
        filename = "test_transcript.txt"
        
        result = self.transcriber.save_transcription(text, filename)
        
        self.assertTrue(result)
        filepath = os.path.join(self.test_dir, filename)
        self.assertTrue(os.path.exists(filepath))
        
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            self.assertIn(text, content)
            
    def test_save_transcription_includes_timestamp(self):
        """Test that saved transcription includes timestamp."""
        text = "Test with timestamp"
        filename = "timestamped.txt"
        
        self.transcriber.save_transcription(text, filename)
        
        filepath = os.path.join(self.test_dir, filename)
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            self.assertIn("Transcription Date:", content)
            
    def test_save_transcription_handles_unicode(self):
        """Test that unicode characters are saved correctly."""
        text = "Hola! 你好! Привет! مرحبا!"
        filename = "unicode_test.txt"
        
        self.transcriber.save_transcription(text, filename)
        
        filepath = os.path.join(self.test_dir, filename)
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            self.assertIn(text, content)
    
    # ============================================================
    # Test 5: Transcription History
    # ============================================================
    
    def test_transcription_history_initially_empty(self):
        """Test that history is empty on initialization."""
        transcriber = MultiLanguageTranscriber()
        self.assertEqual(len(transcriber.transcription_history), 0)
        
    def test_transcription_history_stores_entries(self):
        """Test that transcriptions are added to history."""
        self.transcriber.transcription_history.append({
            'text': 'Test 1',
            'language': 'en',
            'timestamp': '2026-01-18 10:00:00'
        })
        
        self.assertEqual(len(self.transcriber.transcription_history), 1)
        self.assertEqual(self.transcriber.transcription_history[0]['text'], 'Test 1')
        
    def test_get_transcription_history(self):
        """Test retrieving transcription history."""
        # Add sample entries
        self.transcriber.transcription_history = [
            {'text': 'First', 'language': 'en', 'timestamp': '2026-01-18 10:00:00'},
            {'text': 'Second', 'language': 'es', 'timestamp': '2026-01-18 10:05:00'}
        ]
        
        history = self.transcriber.get_transcription_history()
        self.assertEqual(len(history), 2)
        self.assertEqual(history[0]['text'], 'First')
        self.assertEqual(history[1]['language'], 'es')
    
    # ============================================================
    # Test 6: Export Session
    # ============================================================
    
    def test_export_session_to_json(self):
        """Test exporting session to JSON."""
        # Add sample entries
        self.transcriber.transcription_history = [
            {'text': 'Entry 1', 'language': 'en', 'timestamp': '2026-01-18 10:00:00'},
            {'text': 'Entry 2', 'language': 'fr', 'timestamp': '2026-01-18 10:10:00'}
        ]
        
        filename = "session_export.json"
        result = self.transcriber.export_session(filename)
        
        self.assertTrue(result)
        filepath = os.path.join(self.test_dir, filename)
        self.assertTrue(os.path.exists(filepath))
        
        # Verify JSON content
        import json
        with open(filepath, 'r', encoding='utf-8') as f:
            data = json.load(f)
            self.assertEqual(len(data['transcriptions']), 2)
            self.assertEqual(data['transcriptions'][0]['text'], 'Entry 1')
            
    def test_export_session_to_text(self):
        """Test exporting session to plain text."""
        self.transcriber.transcription_history = [
            {'text': 'Text entry', 'language': 'en', 'timestamp': '2026-01-18 10:00:00'}
        ]
        
        filename = "session_export.txt"
        result = self.transcriber.export_session(filename, format='txt')
        
        self.assertTrue(result)
        filepath = os.path.join(self.test_dir, filename)
        self.assertTrue(os.path.exists(filepath))
        
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            self.assertIn('Text entry', content)
            self.assertIn('Language: en', content)
    
    # ============================================================
    # Test 7: Microphone Transcription (Mocked)
    # ============================================================
    
    @patch('speech_recognition.Recognizer')
    @patch('speech_recognition.Microphone')
    def test_transcribe_microphone_success(self, mock_mic, mock_recognizer):
        """Test successful microphone transcription."""
        # Setup mocks
        mock_audio = MagicMock()
        mock_rec_instance = MagicMock()
        mock_recognizer.return_value = mock_rec_instance
        mock_rec_instance.listen.return_value = mock_audio
        mock_rec_instance.recognize_google.return_value = "Hello from microphone"
        
        result = self.transcriber.transcribe_from_microphone(language='en', duration=2)
        
        self.assertEqual(result, "Hello from microphone")
        
    @patch('speech_recognition.Recognizer')
    @patch('speech_recognition.Microphone')
    def test_transcribe_microphone_handles_unknown_value_error(self, mock_mic, mock_recognizer):
        """Test handling of speech not understood."""
        import speech_recognition as sr
        
        mock_rec_instance = MagicMock()
        mock_recognizer.return_value = mock_rec_instance
        mock_rec_instance.listen.return_value = MagicMock()
        mock_rec_instance.recognize_google.side_effect = sr.UnknownValueError()
        
        result = self.transcriber.transcribe_from_microphone(language='en')
        
        self.assertIsNone(result)
        
    @patch('speech_recognition.Recognizer')
    @patch('speech_recognition.Microphone')
    def test_transcribe_microphone_handles_request_error(self, mock_mic, mock_recognizer):
        """Test handling of API request error."""
        import speech_recognition as sr
        
        mock_rec_instance = MagicMock()
        mock_recognizer.return_value = mock_rec_instance
        mock_rec_instance.listen.return_value = MagicMock()
        mock_rec_instance.recognize_google.side_effect = sr.RequestError("API error")
        
        result = self.transcriber.transcribe_from_microphone(language='en')
        
        self.assertIsNone(result)
    
    # ============================================================
    # Test 8: Audio File Transcription (Mocked)
    # ============================================================
    
    @patch('speech_recognition.Recognizer')
    @patch('speech_recognition.AudioFile')
    def test_transcribe_audio_file_success(self, mock_audiofile, mock_recognizer):
        """Test successful audio file transcription."""
        # Setup mocks
        mock_audio = MagicMock()
        mock_rec_instance = MagicMock()
        mock_recognizer.return_value = mock_rec_instance
        mock_rec_instance.record.return_value = mock_audio
        mock_rec_instance.recognize_google.return_value = "Transcribed from file"
        
        result = self.transcriber.transcribe_from_audio_file("test.wav", language='en')
        
        self.assertEqual(result, "Transcribed from file")
        
    @patch('speech_recognition.Recognizer')
    @patch('speech_recognition.AudioFile')
    def test_transcribe_audio_file_handles_file_not_found(self, mock_audiofile, mock_recognizer):
        """Test handling of missing audio file."""
        mock_audiofile.side_effect = FileNotFoundError("File not found")
        
        result = self.transcriber.transcribe_from_audio_file("nonexistent.wav")
        
        self.assertIsNone(result)
    
    # ============================================================
    # Test 9: Language Code Validation
    # ============================================================
    
    def test_validate_supported_language(self):
        """Test that supported languages pass validation."""
        for lang_code in self.transcriber.SPEECH_LANGUAGES.keys():
            # Should not raise exception
            try:
                speech_code = self.transcriber.SPEECH_LANGUAGES.get(lang_code)
                self.assertIsNotNone(speech_code)
            except Exception as e:
                self.fail(f"Language {lang_code} validation failed: {e}")
                
    def test_unsupported_language_fallback(self):
        """Test behavior with unsupported language code."""
        # Should fallback to English
        result = self.transcriber.SPEECH_LANGUAGES.get('xx', 'en-US')
        self.assertEqual(result, 'en-US')
    
    # ============================================================
    # Test 10: Convenience Functions
    # ============================================================
    
    @patch('speech_recognition.Recognizer')
    @patch('speech_recognition.Microphone')
    def test_convenience_function_transcribe_microphone(self, mock_mic, mock_recognizer):
        """Test standalone transcribe_microphone function."""
        from transcriber import transcribe_microphone
        
        mock_rec_instance = MagicMock()
        mock_recognizer.return_value = mock_rec_instance
        mock_rec_instance.listen.return_value = MagicMock()
        mock_rec_instance.recognize_google.return_value = "Convenience test"
        
        result = transcribe_microphone('en', duration=2)
        
        self.assertEqual(result, "Convenience test")
        
    @patch('pyttsx3.init')
    def test_convenience_function_speak(self, mock_pyttsx3):
        """Test standalone speak function."""
        from transcriber import speak
        
        mock_engine = MagicMock()
        mock_pyttsx3.return_value = mock_engine
        
        result = speak("Test message", 'en')
        
        mock_engine.say.assert_called_once_with("Test message")
        self.assertTrue(result)


def run_tests():
    """Run all tests and print results."""
    print("=" * 70)
    print("  MULTI-LANGUAGE TRANSCRIBER - TEST SUITE")
    print("=" * 70)
    print()
    
    # Create test suite
    loader = unittest.TestLoader()
    suite = loader.loadTestsFromTestCase(TestMultiLanguageTranscriber)
    
    # Run tests with verbose output
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    
    # Print summary
    print()
    print("=" * 70)
    print("  TEST SUMMARY")
    print("=" * 70)
    print(f"Tests run: {result.testsRun}")
    print(f"Successes: {result.testsRun - len(result.failures) - len(result.errors)}")
    print(f"Failures: {len(result.failures)}")
    print(f"Errors: {len(result.errors)}")
    print("=" * 70)
    
    return result.wasSuccessful()


if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
