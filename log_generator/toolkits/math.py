"""MathToolkit for mathematical operations."""

from .base import BaseTool, BaseToolkit
import math


class MathToolkit(BaseToolkit):
    """Toolkit for mathematical operations."""

    def _register_tools(self):
        """Register math tools."""
        self.tools = {
            "calculate": BaseTool(
                name="calculate",
                description="Perform mathematical calculations",
                func=self._calculate
            ),
        }

    def _calculate(self, expression: str) -> float:
        """Evaluate a mathematical expression.

        Args:
            expression: Math expression to evaluate

        Returns:
            Calculation result
        """
        try:
            # Safely evaluate mathematical expressions
            # In production, use a proper math parser like sympy
            result = eval(expression, {"__builtins__": {}}, {
                "math": math,
                "abs": abs,
                "round": round,
                "min": min,
                "max": max,
                "sum": sum,
            })
            return float(result)
        except Exception as e:
            raise ValueError(f"Invalid math expression: {e}")
