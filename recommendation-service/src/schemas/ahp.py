from typing import List, Dict
from pydantic import BaseModel, Field, field_validator


class PairwiseMatrixRequest(BaseModel):
    criteria_order: List[str] = Field(
        ...,
        min_length=2,
        description="Ordered list of criteria identifiers, e.g. ['CORE_COMPUTING', 'MATH_STATS', 'DOMAIN_SPECIALTY', 'CUMULATIVE_GPA']"
    )
    matrix: List[List[float]] = Field(
        ...,
        description="Square n x n pairwise comparison matrix following Saaty's 1-9 reciprocal scale"
    )

    @field_validator("matrix")
    @classmethod
    def validate_matrix_square_and_diagonal(cls, v: List[List[float]]) -> List[List[float]]:
        n = len(v)
        if n < 2:
            raise ValueError("Matrix dimension must be at least 2x2")
        for i, row in enumerate(v):
            if len(row) != n:
                raise ValueError(f"Matrix must be square. Row {i} has length {len(row)}, expected {n}")
            if abs(row[i] - 1.0) > 1e-4:
                raise ValueError(f"Diagonal elements must be 1.0. Found matrix[{i}][{i}] = {row[i]}")
            for j, val in enumerate(row):
                if val <= 0:
                    raise ValueError(f"Matrix values must be strictly positive. Found matrix[{i}][{j}] = {val}")
        return v


class AHPWeightCalculationResponse(BaseModel):
    criteria_weights: Dict[str, float] = Field(
        ...,
        description="Calculated normalized priority vector w_i summing to 1.0"
    )
    lambda_max: float = Field(..., description="Principal eigenvalue (lambda_max)")
    consistency_index: float = Field(..., description="Consistency Index (CI)")
    random_index: float = Field(..., description="Saaty Random Index (RI) for matrix dimension n")
    consistency_ratio: float = Field(..., description="Consistency Ratio (CR = CI / RI)")
    is_consistent: bool = Field(
        ...,
        description="True if CR < 0.10, indicating satisfactory judgment consistency"
    )
    message: str = Field(..., description="Human-readable assessment or corrective advice")
