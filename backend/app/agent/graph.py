from langchain_core.messages import SystemMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.checkpoint.sqlite.aio import AsyncSqliteSaver
from langgraph.graph import END, START, StateGraph
from langgraph.prebuilt import ToolNode

from app.agent.prompts import SYSTEM_PROMPT
from app.agent.state import AgentState
from app.agent.tools import ALL_TOOLS
from app.config import settings

_checkpointer: AsyncSqliteSaver | None = None


def _build_llm():
    return ChatGoogleGenerativeAI(
        model=settings.gemini_model,
        google_api_key=settings.gemini_api_key,
    )


async def agent_node(state: AgentState) -> dict:
    llm = _build_llm().bind_tools(ALL_TOOLS)
    messages = state["messages"]
    # Prepend system prompt if not already present
    if not messages or not isinstance(messages[0], SystemMessage):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + messages
    response = await llm.ainvoke(messages)
    return {"messages": [response]}


def should_continue(state: AgentState) -> str:
    last_message = state["messages"][-1]
    if last_message.tool_calls:
        return "tools"
    return END


def build_graph(checkpointer: AsyncSqliteSaver):
    graph = StateGraph(AgentState)
    graph.add_node("agent", agent_node)
    graph.add_node("tools", ToolNode(ALL_TOOLS))
    graph.add_edge(START, "agent")
    graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
    graph.add_edge("tools", "agent")
    return graph.compile(checkpointer=checkpointer)


async def get_checkpointer() -> AsyncSqliteSaver:
    global _checkpointer
    if _checkpointer is None:
        raise RuntimeError("Checkpointer not initialized — call init_checkpointer() first")
    return _checkpointer


async def init_checkpointer() -> AsyncSqliteSaver:
    """Initialize the checkpointer. Called from FastAPI lifespan."""
    global _checkpointer
    import aiosqlite

    conn = await aiosqlite.connect(settings.checkpointer_db_path)
    _checkpointer = AsyncSqliteSaver(conn)
    await _checkpointer.setup()
    return _checkpointer


async def close_checkpointer() -> None:
    """Close the checkpointer connection. Called from FastAPI lifespan."""
    global _checkpointer
    if _checkpointer is not None and _checkpointer.conn is not None:
        await _checkpointer.conn.close()
        _checkpointer = None
