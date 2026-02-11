"""
C.I.P.H.E.R. v3.0 - OJT (On-the-Job Training) AI Agent
========================================================

Backend agent package that provides intelligent IT training across 10 domains:
  Networking, Cybersecurity, Help Desk, Data Analytics, AI/ML,
  Cloud Computing, System Administration, DevOps, Programming, Databases.

Quick start::

    from server.agents.ojt_agent import create_ojt_agent

    agent = create_ojt_agent()
    response = await agent.answer_question(
        "Explain how BGP path selection works",
        domain="networking",
        level="intermediate",
    )
"""

from .ojt_orchestrator import OJTOrchestrator, OJTResponse, IT_DOMAINS, classify_domain
from .concept_teacher import ConceptTeacher, ConceptExplanation
from .scenario_generator import ScenarioGenerator, Scenario, SCENARIO_TYPES
from .helpdesk_simulator import HelpdeskSimulator, HelpDeskTicket, Evaluation, TICKET_CATEGORIES
from .knowledge_router import KnowledgeRouter, RoutingResult, SOURCE_TYPES
from .skill_assessor import SkillAssessor, AssessmentQuestion, SkillAssessment
from .learning_path import LearningPath, LearningPlan, Milestone

__all__ = [
    # Core orchestrator
    "OJTOrchestrator",
    "OJTResponse",
    "IT_DOMAINS",
    "classify_domain",
    # Concept teaching
    "ConceptTeacher",
    "ConceptExplanation",
    # Scenario generation
    "ScenarioGenerator",
    "Scenario",
    "SCENARIO_TYPES",
    # Help desk simulation
    "HelpdeskSimulator",
    "HelpDeskTicket",
    "Evaluation",
    "TICKET_CATEGORIES",
    # Knowledge routing
    "KnowledgeRouter",
    "RoutingResult",
    "SOURCE_TYPES",
    # Skill assessment
    "SkillAssessor",
    "AssessmentQuestion",
    "SkillAssessment",
    # Learning paths
    "LearningPath",
    "LearningPlan",
    "Milestone",
    # Factory
    "create_ojt_agent",
]


def create_ojt_agent() -> OJTOrchestrator:
    """
    Factory function to create a fully wired OJT agent instance.

    Returns an ``OJTOrchestrator`` with all sub-agents (ConceptTeacher,
    HelpdeskSimulator, ScenarioGenerator, LearningPath, KnowledgeRouter,
    SkillAssessor) initialized and ready to use.

    Usage::

        agent = create_ojt_agent()

        # Answer an IT question
        response = await agent.answer_question("What is a VLAN?", domain="networking")

        # Teach a concept
        explanation = await agent.explain_concept("DNS", domain="networking", level="beginner")

        # Simulate a help desk ticket
        ticket = await agent.simulate_ticket(domain="help_desk", difficulty="medium")

        # Generate a real-world scenario
        scenario = await agent.get_real_world_scenario("cybersecurity", "incident response")

        # Build a learning path
        plan = await agent.generate_learning_path("cloud_computing", "beginner", "advanced")

        # Knowledge check
        questions = await agent.knowledge_check("databases", "indexing", num_questions=5)
    """
    return OJTOrchestrator()
