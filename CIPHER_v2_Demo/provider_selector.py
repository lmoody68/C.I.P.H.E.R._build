# provider_selector.py

from tool_provider import LocalToolProvider


class ProviderSelector:
    """
    Centralized provider control.
    MCP providers are intentionally NOT imported yet.
    """

    LOCAL = "local"
    CLAUDE_MCP = "claude_mcp"
    MOONSHOT = "moonshot"

    def __init__(self):
        self.current_provider = self.LOCAL

    def get_provider(self):
        if self.current_provider == self.LOCAL:
            return LocalToolProvider()

        # Placeholder hooks (NOT ENABLED)
        elif self.current_provider == self.CLAUDE_MCP:
            raise NotImplementedError("Claude MCP provider not enabled")

        elif self.current_provider == self.MOONSHOT:
            raise NotImplementedError("Moonshot provider not enabled")

        else:
            raise ValueError("Unknown provider")

    def set_provider(self, provider_name: str):
        self.current_provider = provider_name
