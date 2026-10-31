import numpy as np
from typing import List, Dict, Tuple
from src.schemas.ahp import AHPWeightCalculationResponse
from src.schemas.recommendation import CourseGradeInput


class AHPEngine:
    """
    Analytic Hierarchy Process (AHP) Mathematical Engine.
    Implements Saaty's method for pairwise comparison matrix decomposition,
    priority vector derivation, and Consistency Ratio (CR) verification.
    """

    # Saaty's Standard Random Consistency Index (RI) table for matrix size n = 1 to 15
    RANDOM_INDEX_TABLE = {
        1: 0.00,
        2: 0.00,
        3: 0.58,
        4: 0.90,
        5: 1.12,
        6: 1.24,
        7: 1.32,
        8: 1.41,
        9: 1.45,
        10: 1.49,
        11: 1.51,
        12: 1.54,
        13: 1.56,
        14: 1.57,
        15: 1.59,
    }

    @classmethod
    def calculate_weights_and_consistency(
        cls,
        matrix_data: List[List[float]],
        criteria_order: List[str]
    ) -> AHPWeightCalculationResponse:
        """
        Derives normalized criteria weights and assesses judgment consistency.
        
        Formula:
        1. Column Normalization: a'_ij = a_ij / sum(a_kj)
        2. Priority Vector w_i: mean of row a'_i
        3. Maximum Eigenvalue (lambda_max): mean of (A * w)_i / w_i
        4. Consistency Index (CI): (lambda_max - n) / (n - 1)
        5. Consistency Ratio (CR): CI / RI(n)
        """
        A = np.array(matrix_data, dtype=float)
        n = A.shape[0]

        if n != len(criteria_order):
            raise ValueError(f"Matrix size ({n}x{n}) must match criteria count ({len(criteria_order)})")

        # 1. Normalize columns
        col_sums = A.sum(axis=0)
        # Avoid division by zero
        col_sums[col_sums == 0] = 1e-9
        normalized_matrix = A / col_sums

        # 2. Derive priority vector w (row averages)
        weights = normalized_matrix.mean(axis=1)

        # 3. Calculate principal eigenvalue (lambda_max)
        weighted_sum_vector = np.dot(A, weights)
        # Ratio of weighted sum to priority weight
        ratio_vector = weighted_sum_vector / weights
        lambda_max = float(np.mean(ratio_vector))

        # 4. Consistency Index (CI)
        if n <= 2:
            ci = 0.0
            cr = 0.0
            ri = 0.0
        else:
            ci = (lambda_max - n) / (n - 1)
            ri = cls.RANDOM_INDEX_TABLE.get(n, 1.59)
            cr = ci / ri if ri > 0 else 0.0

        is_consistent = cr < 0.10

        if is_consistent:
            msg = f"Consistent matrix. CR = {cr:.4f} < 0.10 (Pass)"
        else:
            msg = (
                f"Inconsistent matrix! CR = {cr:.4f} >= 0.10. "
                "Pairwise comparisons must be revised by the academic committee."
            )

        weight_dict = {
            criteria_order[i]: round(float(weights[i]), 4)
            for i in range(n)
        }

        return AHPWeightCalculationResponse(
            criteria_weights=weight_dict,
            lambda_max=round(lambda_max, 4),
            consistency_index=round(ci, 4),
            random_index=round(ri, 4),
            consistency_ratio=round(cr, 4),
            is_consistent=is_consistent,
            message=msg
        )

    @classmethod
    def evaluate_transcript_readiness(
        cls,
        grades: List[CourseGradeInput],
        cumulative_gpa: float,
        criteria_weights: Dict[str, float]
    ) -> Tuple[float, Dict[str, float]]:
        """
        Calculates academic readiness by mapping student grades to career-specific AHP criteria.
        Scores are normalized to [0.0, 1.0].
        """
        # Group grades by category
        category_credit_sum: Dict[str, float] = {}
        category_weighted_points: Dict[str, float] = {}

        for g in grades:
            cat = g.category.upper()
            category_credit_sum[cat] = category_credit_sum.get(cat, 0.0) + g.credits
            category_weighted_points[cat] = category_weighted_points.get(cat, 0.0) + (g.grade_point * g.credits)

        category_normalized_scores: Dict[str, float] = {}
        for cat, creds in category_credit_sum.items():
            if creds > 0:
                # Grade point average for category divided by max GPA (4.0)
                cat_gpa = category_weighted_points[cat] / creds
                category_normalized_scores[cat] = min(max(cat_gpa / 4.0, 0.0), 1.0)
            else:
                category_normalized_scores[cat] = 0.0

        # Special criterion: CUMULATIVE_GPA
        category_normalized_scores["CUMULATIVE_GPA"] = min(max(cumulative_gpa / 4.0, 0.0), 1.0)

        # Calculate final weighted AHP readiness score
        total_readiness = 0.0
        contributions: Dict[str, float] = {}
        weight_sum = sum(criteria_weights.values()) or 1.0

        for crit, w in criteria_weights.items():
            # Normalized weight
            norm_w = w / weight_sum
            crit_score = category_normalized_scores.get(crit.upper(), category_normalized_scores.get("CUMULATIVE_GPA", 0.0))
            score_contrib = norm_w * crit_score
            contributions[crit] = round(score_contrib, 4)
            total_readiness += score_contrib

        return min(max(round(total_readiness, 4), 0.0), 1.0), contributions
