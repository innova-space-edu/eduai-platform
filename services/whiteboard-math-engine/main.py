from __future__ import annotations

import os
import secrets
import importlib.util
from pathlib import Path
from typing import Any, Literal

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
from sympy import Eq, Symbol, diff, simplify, solveset, S, FiniteSet
from sympy.core.expr import Expr
# The browser and server share exactly the same reviewed parser.
source = Path(__file__).with_name("eduai_math_engine.py")
if not source.is_file():
    source = Path(__file__).resolve().parents[2] / "public" / "eduai-math-engine.py"
spec = importlib.util.spec_from_file_location("eduai_math_engine", source)
math_core = importlib.util.module_from_spec(spec)
spec.loader.exec_module(math_core)

app = FastAPI(title="EduAI Whiteboard Math Engine", version="1.0.0")


class SolveRequest(BaseModel):
    latex: str = Field(min_length=1, max_length=8000)
    lines: list[str] = Field(default_factory=list, max_length=30)
    mode: Literal["solve", "verify", "hint", "explain", "graph"] = "solve"


class Step(BaseModel):
    index: int
    explanation: str
    latex: str
    valid: bool | None = None


class VerificationLine(BaseModel):
    index: int
    latex: str
    valid: bool | None
    message: str
    operation: str | None = None


class Verification(BaseModel):
    valid: bool | None
    substitutionLatex: str | None = None
    message: str | None = None
    lines: list[VerificationLine] | None = None


class SolveResponse(BaseModel):
    normalizedLatex: str
    classification: str
    steps: list[Step]
    answerLatex: str
    explanation: str
    verified: bool
    engine: Literal["sympy"] = "sympy"
    verification: Verification | None = None
    graph: dict[str, Any] | None = None
    warning: str | None = None


def authorize(authorization: str | None) -> None:
    token = os.getenv("WHITEBOARD_MATH_ENGINE_TOKEN", "").strip()
    if not token:
        raise HTTPException(status_code=503, detail="Math engine authentication not configured")
    if not authorization or not secrets.compare_digest(authorization, f"Bearer {token}"):
        raise HTTPException(status_code=401, detail="Unauthorized")


def strip_math_delimiters(value: str) -> str:
    source = value.strip()
    while source.startswith("$"):
        source = source[1:]
    while source.endswith("$"):
        source = source[:-1]
    return source.strip()


def parse_expression(value: str) -> Expr:
    expr=math_core.expression(strip_math_delimiters(value))
    if expr.free_symbols:
        math_core.polynomial(expr)
    return expr


def parse_equation(value: str) -> Eq | Expr:
    source=strip_math_delimiters(value)
    if "=" not in source:
        return parse_expression(source)
    if source.count("=")!=1:
        raise ValueError("Expected one equality")
    left,right=source.split("=")
    a,b=parse_expression(left),parse_expression(right)
    math_core.polynomial(a-b)
    return Eq(a,b,evaluate=False)


def latex_string(value: Any) -> str:
    from sympy import latex

    return latex(value)


def equation_difference(value: Eq | Expr) -> Expr:
    if isinstance(value, Eq):
        return simplify(value.lhs - value.rhs)
    return simplify(value)


def expressions_equivalent(first: str, second: str) -> bool | None:
    try:
        a,b=parse_equation(first),parse_equation(second)
        if isinstance(a,Eq) != isinstance(b,Eq):
            return None
        if isinstance(a,Eq):
            left=solveset(equation_difference(a),math_core.X,domain=S.Reals)
            right=solveset(equation_difference(b),math_core.X,domain=S.Reals)
            if left==right:return True
            if isinstance(left,FiniteSet) and isinstance(right,FiniteSet):return False
            if left in (S.Reals,S.EmptySet) and right in (S.Reals,S.EmptySet):return False
            return None
        return bool(simplify(a-b)==0)
    except Exception:
        return None


def verify_lines(lines: list[str]) -> list[VerificationLine]:
    clean = [strip_math_delimiters(line) for line in lines if line.strip()]
    output: list[VerificationLine] = []
    for index, line in enumerate(clean):
        if index == 0:
            output.append(VerificationLine(index=0, latex=line, valid=True, message="Expresión inicial."))
            continue
        equivalent = expressions_equivalent(clean[index - 1], line)
        if equivalent is True:
            output.append(VerificationLine(index=index, latex=line, valid=True, message="La transformación conserva la equivalencia."))
        elif equivalent is False:
            output.append(VerificationLine(index=index, latex=line, valid=False, message="Esta transformación cambia la expresión o el conjunto solución."))
        else:
            output.append(VerificationLine(index=index, latex=line, valid=None, message="No fue posible demostrar este paso automáticamente."))
    return output


def graph_payload(expression: Expr, variable: Symbol) -> dict[str, Any] | None:
    from sympy import lambdify

    try:
        function = lambdify(variable, expression, modules=["math"])
        points: list[dict[str, float]] = []
        values: list[float] = []
        for index in range(121):
            x_value = -10 + index / 6
            try:
                y_value = float(function(x_value))
            except Exception:
                continue
            if not (-1000 <= y_value <= 1000):
                continue
            points.append({"x": x_value, "y": y_value})
            values.append(y_value)
        if len(points) < 3:
            return None
        return {
            "expressionLatex": latex_string(expression),
            "xMin": -10,
            "xMax": 10,
            "yMin": max(-100, min(values + [-1])),
            "yMax": min(100, max(values + [1])),
            "points": points,
        }
    except Exception:
        return None


def solve_symbolic(request: SolveRequest) -> SolveResponse:
    source = strip_math_delimiters(request.latex)
    parsed = parse_equation(source)
    variables = sorted(equation_difference(parsed).free_symbols, key=lambda symbol: symbol.name)
    variable = math_core.X

    if request.mode == "verify" and len(request.lines) > 1:
        verified_lines = verify_lines(request.lines)
        valid = False if any(line.valid is False for line in verified_lines) else True if all(line.valid is True for line in verified_lines) else None
        return SolveResponse(
            normalizedLatex=source,
            classification="procedure",
            steps=[Step(index=line.index, explanation=line.message, latex=line.latex, valid=line.valid) for line in verified_lines],
            answerLatex=strip_math_delimiters(request.lines[-1]),
            explanation="Cada línea fue comparada simbólicamente con la anterior.",
            verified=valid is True,
            verification=Verification(valid=valid, lines=verified_lines),
            warning="Algunos pasos no pudieron demostrarse." if any(line.valid is None for line in verified_lines) else None,
        )

    if isinstance(parsed, Eq):
        solutions = solveset(equation_difference(parsed), variable, domain=S.Reals)
        if solutions not in (S.Reals,S.EmptySet) and not isinstance(solutions,FiniteSet):
            raise ValueError("Uncertified solution set")
        steps = [
            Step(index=1, explanation="Se lleva la ecuación a una forma simbólica equivalente.", latex=latex_string(equation_difference(parsed))+"=0", valid=True),
            Step(index=2, explanation="Se obtiene el conjunto de soluciones reales.", latex=latex_string(solutions), valid=True),
        ]
        answer = latex_string(solutions) if solutions in (S.Reals,S.EmptySet) else "x\\in "+latex_string(solutions)
        valid = solutions in (S.Reals,S.EmptySet) or all(simplify(parsed.lhs.subs(variable,v)-parsed.rhs.subs(variable,v))==0 for v in solutions)
        graph = graph_payload(equation_difference(parsed), variable)
        return SolveResponse(
            normalizedLatex=source,
            classification="equation",
            steps=steps,
            answerLatex=answer,
            explanation="La solución fue calculada y verificada mediante sustitución simbólica.",
            verified=valid,
            verification=Verification(valid=valid, message="Sustitución simbólica verificada."),
            graph=graph,
        )

    simplified = simplify(parsed)
    graph = graph_payload(simplified, variable) if variable in simplified.free_symbols else None
    steps = [Step(index=1, explanation="Se simplifica la expresión simbólicamente.", latex=latex_string(simplified), valid=True)]
    if request.mode == "explain" and variable in simplified.free_symbols:
        derivative = diff(simplified, variable)
        steps.append(Step(index=2, explanation="Se calcula la derivada como información complementaria.", latex=latex_string(derivative), valid=True))
    return SolveResponse(
        normalizedLatex=source,
        classification="expression" if variables else "numeric-expression",
        steps=steps,
        answerLatex=latex_string(simplified),
        explanation="La expresión fue procesada por el motor simbólico.",
        verified=True,
        verification=Verification(valid=True),
        graph=graph,
    )


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "engine": "sympy"}


@app.post("/solve", response_model=SolveResponse)
def solve_route(request: SolveRequest, authorization: str | None = Header(default=None)) -> SolveResponse:
    authorize(authorization)
    try:
        response = solve_symbolic(request)
        if request.mode == "hint":
            response.answerLatex = ""
            response.steps = [Step(index=1, explanation="Identifica la operación principal antes de resolver.", latex="")]
            response.explanation = response.steps[0].explanation if response.steps else "Identifica la operación principal."
        return response
    except Exception as error:
        raise HTTPException(status_code=422, detail="Expresión fuera del dominio matemático admitido") from error


class CalculateRequest(BaseModel):
    message: str = Field(min_length=1,max_length=512)


@app.post("/calculate")
def calculate_route(request: CalculateRequest, authorization: str | None = Header(default=None)):
    authorize(authorization)
    result=math_core.solve_query(request.message)
    if result is None:
        raise HTTPException(status_code=422, detail="Consulta fuera del dominio admitido")
    return {**result,"provider":"Python · SymPy servidor"}
