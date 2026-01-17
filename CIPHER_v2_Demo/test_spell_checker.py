import sys
import os

current_dir = os.path.dirname(__file__)
sys.path.append(current_dir)

from spell_checker import get_default_service

def main():
    svc = get_default_service()
    print("available:", svc.is_available())
    text = "This is a tehcnical qusetion about Kubernetes and Dockr."
    findings = svc.find_misspellings(text)
    print("findings:", findings)
    mapping = {i['word']: (i['suggestions'][0] if i['suggestions'] else i['word']) for i in findings}
    corrected = svc.apply_corrections(text, mapping)
    print("corrected:", corrected)

if __name__ == "__main__":
    main()
