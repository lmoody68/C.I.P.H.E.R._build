# grading_engine.py
"""
Deterministic grading engine for C.I.P.H.E.R.
Evaluates interview answers using keyword matching, domain validation,
and structured scoring without relying on generative AI.
"""

from typing import Dict, List, Tuple

# Domain-specific keywords for validation
DOMAIN_KEYWORDS = {
    "Networking": [
        "tcp", "udp", "ip", "subnet", "mask", "router", "switch", "nat", 
        "dhcp", "dns", "osi", "layer", "packet", "protocol", "port",
        "gateway", "firewall", "vlan", "bandwidth", "latency", "ping",
        "connectivity", "internet"
    ],
    "Cybersecurity": [
        "encryption", "symmetric", "asymmetric", "firewall", "malware",
        "phishing", "vulnerability", "threat", "authentication", "authorization",
        "ssl", "tls", "certificate", "hash", "password", "breach", "attack",
        "security", "privilege", "access control"
    ],
    "Cloud": [
        "iaas", "paas", "saas", "aws", "azure", "gcp", "virtual", "instance",
        "container", "kubernetes", "docker", "scalability", "elasticity",
        "load balancer", "cdn", "region", "availability", "fault tolerance",
        "serverless", "lambda"
    ],
    "AI/ML": [
        "supervised", "unsupervised", "neural", "network", "model", "training",
        "testing", "validation", "overfitting", "underfitting", "bias", "variance",
        "regression", "classification", "clustering", "accuracy", "precision",
        "recall", "dataset", "feature"
    ],
    "Data Analysis": [
        "data", "dataset", "normalization", "structured", "unstructured",
        "missing", "null", "outlier", "correlation", "causation", "analysis",
        "visualization", "statistics", "mean", "median", "mode", "standard deviation",
        "pandas", "excel", "sql"
    ],
    "General IT": [
        "ram", "cpu", "storage", "hard drive", "ssd", "boot", "bios", "os",
        "operating system", "windows", "linux", "mac", "ip address", "mac address",
        "dns", "troubleshoot", "hardware", "software", "driver", "ping",
        "network", "internet", "connectivity"
    ]
}

# Expected answer components for common questions
ANSWER_RUBRICS = {
    "subnet mask": {
        "required_concepts": ["network", "ip", "divide", "identify"],
        "bonus_concepts": ["binary", "cidr", "class"],
        "min_words": 15
    },
    "tcp udp": {
        "required_concepts": ["connection", "reliable", "unreliable", "speed"],
        "bonus_concepts": ["handshake", "streaming", "acknowledgment"],
        "min_words": 20
    },
    "firewall": {
        "required_concepts": ["network", "security", "filter", "traffic"],
        "bonus_concepts": ["rules", "packet", "inbound", "outbound"],
        "min_words": 15
    },
    "reach the internet": {
        "required_concepts": ["ping", "gateway", "dns", "ip"],
        "bonus_concepts": ["route", "connectivity", "cable", "wifi"],
        "min_words": 8
    },
    "encryption": {
        "required_concepts": ["data", "secure", "key", "decrypt"],
        "bonus_concepts": ["algorithm", "public", "private", "cipher"],
        "min_words": 20
    },
    "cloud computing": {
        "required_concepts": ["remote", "internet", "server", "scalable"],
        "bonus_concepts": ["on-demand", "pay-as-you-go", "virtualization"],
        "min_words": 15
    },
    "machine learning": {
        "required_concepts": ["data", "model", "train", "predict"],
        "bonus_concepts": ["algorithm", "pattern", "supervised", "unsupervised"],
        "min_words": 20
    }
}


class GradingEngine:
    """
    Evaluates interview answers using deterministic logic.
    """

    def __init__(self):
        self.domain_keywords = DOMAIN_KEYWORDS
        self.rubrics = ANSWER_RUBRICS

    def grade_answer(
        self, 
        question: str, 
        answer: str, 
        domain: str = "General IT"
    ) -> Dict:
        """
        Grades a single answer against domain keywords and rubrics.
        
        Returns:
            {
                "score": float (0.0 - 1.0),
                "matched_keywords": list,
                "feedback": str,
                "completeness": str
            }
        """
        if not answer or len(answer.strip()) < 5:
            return {
                "score": 0.0,
                "matched_keywords": [],
                "feedback": "Answer too short or empty.",
                "completeness": "Incomplete"
            }

        answer_lower = answer.lower()
        question_lower = question.lower()
        
        # Get domain keywords
        domain_keys = self.domain_keywords.get(domain, [])
        
        # Match keywords
        matched = [kw for kw in domain_keys if kw in answer_lower]
        
        # Find applicable rubric
        rubric = self._find_rubric(question_lower)
        
        # Calculate score
        score = self._calculate_score(
            answer_lower, 
            matched, 
            rubric,
            len(answer.split())
        )
        
        # Generate feedback
        feedback = self._generate_feedback(score, matched, rubric, len(answer.split()))
        
        # Determine completeness
        completeness = self._assess_completeness(score)
        
        return {
            "score": round(score, 2),
            "matched_keywords": matched,
            "feedback": feedback,
            "completeness": completeness
        }

    def grade_session(self, session_data: Dict) -> Dict:
        """
        Grades all answers in a session.
        
        Args:
            session_data: {
                "domains": list,
                "questions": list,
                "answers": dict (question: answer)
            }
            
        Returns:
            {
                question: {
                    "score": float,
                    "matched_keywords": list,
                    "feedback": str,
                    "completeness": str
                }
            }
        """
        domains = session_data.get("domains", ["General IT"])
        questions = session_data.get("questions", [])
        answers = session_data.get("answers", {})
        
        results = {}
        
        for question in questions:
            answer = answers.get(question, "")
            # Use first domain as primary (can be enhanced later)
            domain = domains[0] if domains else "General IT"
            results[question] = self.grade_answer(question, answer, domain)
        
        return results

    def _find_rubric(self, question: str) -> Dict:
        """
        Finds the most relevant rubric for a question.
        """
        for key, rubric in self.rubrics.items():
            if key in question:
                return rubric
        return {
            "required_concepts": [],
            "bonus_concepts": [],
            "min_words": 10
        }

    def _calculate_score(
        self, 
        answer: str, 
        matched_keywords: List[str],
        rubric: Dict,
        word_count: int
    ) -> float:
        """
        Calculates a score from 0.0 to 1.0 based on:
        - Keyword matches
        - Required concepts
        - Word count adequacy
        """
        score = 0.0
        
        # Keyword score (40% weight)
        if matched_keywords:
            keyword_score = min(len(matched_keywords) / 5.0, 1.0) * 0.4
            score += keyword_score
        
        # Required concepts (40% weight)
        required = rubric.get("required_concepts", [])
        if required:
            matched_required = sum(1 for concept in required if concept in answer)
            concept_score = (matched_required / len(required)) * 0.4
            score += concept_score
        
        # Word count adequacy (20% weight)
        min_words = rubric.get("min_words", 10)
        if word_count >= min_words:
            score += 0.2
        elif word_count >= min_words * 0.7:
            score += 0.1

        # Floor for partially relevant but short answers
        if score == 0 and (matched_keywords or rubric.get("required_concepts")):
            score = 0.15
        
        return min(score, 1.0)

    def _generate_feedback(
        self, 
        score: float, 
        matched_keywords: List[str],
        rubric: Dict,
        word_count: int
    ) -> str:
        """
        Generates human-readable feedback based on score.
        """
        if score >= 0.9:
            return "Excellent answer! Demonstrates strong understanding."
        elif score >= 0.75:
            return "Good answer with relevant technical concepts. Could expand on details."
        elif score >= 0.5:
            base = "Adequate answer but missing key concepts. "
            if word_count < rubric.get("min_words", 10):
                return base + "Consider providing more detail."
            return base + "Review domain-specific terminology."
        elif score >= 0.25:
            return "Partial understanding shown. Recommend reviewing foundational concepts."
        else:
            return "Answer needs significant improvement. Consider rephrasing with technical details."

    def _assess_completeness(self, score: float) -> str:
        """
        Categorizes answer completeness.
        """
        if score >= 0.75:
            return "Complete"
        elif score >= 0.5:
            return "Mostly Complete"
        elif score >= 0.25:
            return "Partially Complete"
        else:
            return "Incomplete"


# ------------------------------
# Quick CLI test snippet (optional)
# ------------------------------
if __name__ == "__main__":
    grader = GradingEngine()
    
    # Test case
    test_question = "Explain what a subnet mask is and why it's important."
    test_answer = "A subnet mask is used to divide an IP network into smaller subnetworks. It helps identify which part of an IP address is the network portion and which is the host portion."
    
    result = grader.grade_answer(test_question, test_answer, "Networking")
    
    print("Question:", test_question)
    print("Answer:", test_answer)
    print("\nGrading Result:")
    print(f"Score: {result['score']}")
    print(f"Matched Keywords: {result['matched_keywords']}")
    print(f"Completeness: {result['completeness']}")
    print(f"Feedback: {result['feedback']}")