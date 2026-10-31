import re
from typing import List, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


class CosineEngine:
    """
    Content-Based Filtering NLP Engine using TF-IDF and Cosine Similarity.
    Computes semantic alignment between student interest narrative and target career profiles.
    """

    STOPWORDS = {
        "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't",
        "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can't",
        "cannot", "could", "couldn't", "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during",
        "each", "few", "for", "from", "further", "had", "hadn't", "has", "hasn't", "have", "haven't", "having", "he",
        "her", "here", "hers", "herself", "him", "himself", "his", "how", "i", "if", "in", "into", "is", "isn't",
        "it", "it's", "its", "itself", "let's", "me", "more", "most", "mustn't", "my", "myself", "no", "nor", "not",
        "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own",
        "same", "shan't", "she", "should", "shouldn't", "so", "some", "such", "than", "that", "the", "their", "theirs",
        "them", "themselves", "then", "there", "these", "they", "this", "those", "through", "to", "too", "under",
        "until", "up", "very", "was", "wasn't", "we", "were", "weren't", "what", "when", "where", "which", "while",
        "who", "whom", "why", "with", "won't", "would", "wouldn't", "you", "your", "yours", "yourself", "yourselves"
    }

    @classmethod
    def preprocess_text(cls, text: str) -> str:
        """Cleans and standardizes raw text."""
        if not text:
            return ""
        # Lowercase and strip punctuation/digits
        cleaned = re.sub(r"[^a-zA-Z\s]", " ", text.lower())
        tokens = [w for w in cleaned.split() if len(w) > 2 and w not in cls.STOPWORDS]
        return " ".join(tokens)

    @classmethod
    def calculate_similarity(
        cls,
        student_text: str,
        career_corpus: str
    ) -> Tuple[float, List[str]]:
        """
        Calculates cosine similarity between student narrative and career corpus.
        Also identifies overlapping keywords for Explainable AI (XAI).
        """
        clean_student = cls.preprocess_text(student_text)
        clean_career = cls.preprocess_text(career_corpus)

        if not clean_student or not clean_career:
            return 0.0, []

        corpus = [clean_student, clean_career]
        vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            sublinear_tf=True
        )

        try:
            tfidf_matrix = vectorizer.fit_transform(corpus)
            similarity = float(cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0])
            similarity = round(min(max(similarity, 0.0), 1.0), 4)

            # Extract overlapping features (XAI)
            feature_names = np.array(vectorizer.get_feature_names_out())
            student_vec = tfidf_matrix[0].toarray()[0]
            career_vec = tfidf_matrix[1].toarray()[0]

            # Features present in both vectors
            overlap_mask = (student_vec > 0) & (career_vec > 0)
            overlap_indices = np.where(overlap_mask)[0]

            if len(overlap_indices) > 0:
                # Rank matched keywords by combined TF-IDF importance
                combined_scores = student_vec[overlap_indices] * career_vec[overlap_indices]
                sorted_order = np.argsort(combined_scores)[::-1]
                top_matched = feature_names[overlap_indices][sorted_order][:8].tolist()
            else:
                top_matched = []

            return similarity, top_matched
        except Exception:
            return 0.0, []
