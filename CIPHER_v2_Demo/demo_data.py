from cipher_demo import add_notebook_entry, ingest_document

demo_docs = [
    {'text': 'PowerShell: Get a list of inactive Active Directory users older than 90 days.', 'metadata': {'domain': 'CLI_OPERATIONS', 'context': 'PowerShell AD audit'}},
    {'text': 'Active Directory: Use Get-ADUser -Filter * to retrieve users. Use -Properties LastLogonDate to check activity.', 'metadata': {'domain': 'IDENTITY_AND_ACCESS', 'context': 'AD user query'}},
    {'text': 'Azure: Create a VM using az vm create --resource-group MyResourceGroup --name MyVM --image UbuntuLTS.', 'metadata': {'domain': 'CLOUD_ADMINISTRATION', 'context': 'Azure VM creation'}},
]

# Notebook demo entries
add_notebook_entry('IT_Tips', 'PowerShell: To list all AD users with LastLogonDate, use Get-ADUser -Filter * -Properties LastLogonDate', ['PowerShell','AD','CLI'])
