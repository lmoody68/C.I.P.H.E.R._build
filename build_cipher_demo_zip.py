import os
import zipfile

# Folder to create
folder = "CIPHER_v2_Demo"
os.makedirs(folder, exist_ok=True)
os.makedirs(os.path.join(folder, "notebooks"), exist_ok=True)

# Files to write
files = {
"requirements.txt": """numpy
faiss-cpu
sentence-transformers
speechrecognition
pyttsx3
""",

"README.md": "# C.I.P.H.E.R. v2 Demo\n\n" \
"## Setup Instructions (Windows)\n\n" \
"1. Install Python 3.10+ and ensure it's in PATH.\n" \
"2. Open PowerShell or VS Code terminal in this folder.\n" \
"3. Install dependencies:\n\n" \
"   pip install -r requirements.txt\n" \
"   pip install pipwin\n" \
"   pipwin install pyaudio  # for microphone support\n\n" \
"4. Run the demo:\n\n" \
"   python cipher_demo.py\n\n" \
"5. Try commands like:\n" \
"   - 'Show me PowerShell commands for AD audit'\n" \
"   - 'Resume review for Network Administrator'\n" \
"   - 'Summarize notebook IT_Tips'\n\n" \
"Voice + CLI fallback supported.\n",

"demo_data.py": "from cipher_demo import add_notebook_entry, ingest_document\n\n" \
"demo_docs = [\n" \
"    {'text': 'PowerShell: Get a list of inactive Active Directory users older than 90 days.', 'metadata': {'domain': 'CLI_OPERATIONS', 'context': 'PowerShell AD audit'}},\n" \
"    {'text': 'Active Directory: Use Get-ADUser -Filter * to retrieve users. Use -Properties LastLogonDate to check activity.', 'metadata': {'domain': 'IDENTITY_AND_ACCESS', 'context': 'AD user query'}},\n" \
"    {'text': 'Azure: Create a VM using az vm create --resource-group MyResourceGroup --name MyVM --image UbuntuLTS.', 'metadata': {'domain': 'CLOUD_ADMINISTRATION', 'context': 'Azure VM creation'}},\n" \
"]\n\n" \
"# Notebook demo entries\n" \
"add_notebook_entry('IT_Tips', 'PowerShell: To list all AD users with LastLogonDate, use Get-ADUser -Filter * -Properties LastLogonDate', ['PowerShell','AD','CLI'])\n",

# Note: Add your full cipher_demo.py content here
"cipher_demo.py": "# Paste your full consolidated skeleton here\n"
}

# Write files
for fname, content in files.items():
    with open(os.path.join(folder, fname), "w", encoding="utf-8") as f:
        f.write(content)

# Create ZIP
zip_name = folder + ".zip"
with zipfile.ZipFile(zip_name, "w", zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, filelist in os.walk(folder):
        for file in filelist:
            zipf.write(os.path.join(root, file), os.path.relpath(os.path.join(root, file), folder))

print(f"Created demo ZIP: {zip_name}")
