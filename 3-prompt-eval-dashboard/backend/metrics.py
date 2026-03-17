"""
Evaluation metrics using scikit-learn TF-IDF similarity (no PyTorch required).
Lightweight alternative to sentence-transformers for disk-constrained environments.
"""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

PRICING = {
    "claude-sonnet-4-6": {"input": 3.00, "output": 15.00},
    "claude-haiku-4-5-20251001": {"input": 0.80, "output": 4.00},
}


def semantic_similarity(text_a: str, text_b: str) -> float:
    """TF-IDF cosine similarity as a lightweight semantic similarity proxy."""
    if not text_a or not text_b:
        return 0.0
    try:
        vectorizer = TfidfVectorizer()
        matrix = vectorizer.fit_transform([text_a, text_b])
        sim = cosine_similarity(matrix[0:1], matrix[1:2])[0][0]
        return float(round(sim, 4))
    except Exception:
        return 0.0


def estimate_cost(input_tokens: int, output_tokens: int, model: str) -> float:
    rates = PRICING.get(model, PRICING["claude-sonnet-4-6"])
    cost = (input_tokens / 1_000_000) * rates["input"] + (output_tokens / 1_000_000) * rates["output"]
    return round(cost, 6)
