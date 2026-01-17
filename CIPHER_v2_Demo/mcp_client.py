from fastmcp.client import Client
from fastmcp.client.transports import PythonStdioTransport

# Path to the MCP server script
# Make sure you also have 'mcp_server.py' in the same folder with the server code
SCRIPT_PATH = "C:\\Users\\lesli\\Documents\\mcp_server.py"

# Initialize transport
transport = PythonStdioTransport(script_path=SCRIPT_PATH)

# Create client using the transport
client = Client(transport=transport)

print("Connected to MCP server. Type commands or 'exit' to quit.")

# Loop to send commands to the server
while True:
    cmd = input("Command> ")
    if cmd.lower() == "exit":
        print("Exiting MCP client.")
        break
    try:
        response = client.send_command(cmd)
        print("Server response:", response)
    except Exception as e:
        print("Error sending command:", e)

