"""Bounded educational mathematics. Input is data; never eval or sympify strings."""
import ast
import re
import json
import sympy as sp

X, Y = sp.symbols("x y", real=True)
NAMES = {"x": X, "y": Y, "pi": sp.pi, "e": sp.E}
FUNCTIONS = {"sqrt": sp.sqrt, "sin": sp.sin, "cos": sp.cos, "tan": sp.tan,
             "ln": sp.log, "log": lambda a: sp.log(a, 10), "exp": sp.exp, "abs": sp.Abs}
class Unsupported(ValueError):
    pass

def normalize(value):
    s = value.strip().replace("−", "-").replace("×", "*").replace("÷", "/").replace("π", "pi")
    s = s.replace("²", "^2").replace("³", "^3").replace("·", "*")
    if s.startswith("$$") and s.endswith("$$"): s = s[2:-2]
    elif s.startswith("$") and s.endswith("$"): s = s[1:-1]
    s = s.replace(r"\left", "").replace(r"\right", "")
    s = s.replace(r"\cdot", "*").replace(r"\times", "*").replace(r"\div", "/").replace(r"\pi", "pi")
    for _ in range(6):
        s = re.sub(r"\\(?:dfrac|tfrac|frac)\{([^{}]+)\}\{([^{}]+)\}", r"((\1)/(\2))", s)
        s = re.sub(r"\\sqrt\{([^{}]+)\}", r"sqrt(\1)", s)
        s = re.sub(r"\^\{([^{}]+)\}", r"^(\1)", s)
    s = re.sub(r"\\(sin|cos|tan|ln|log|exp)\b", r"\1", s)
    s = s.replace("^", "**").strip()
    s = re.sub(r"(?<=\d)\s*(?=[xy(])", "*", s)
    s = re.sub(r"(?<=[xy)])\s*(?=\()", "*", s)
    s = re.sub(r"(?<=\))\s*(?=[xy\d])", "*", s)
    return s

def expression(text, *, rational_variable=False):
    s = normalize(text)
    if not s or len(s)>240 or not re.fullmatch(r"[a-z0-9+\-*/().\s]+", s):
        raise Unsupported("Expresión no admitida")
    if any(len(n)>12 for n in re.findall(r"\d+",s)):
        raise Unsupported("Número demasiado grande")
    root = ast.parse(s,mode="eval")
    if sum(1 for _ in ast.walk(root))>70: raise Unsupported("Expresión demasiado compleja")
    def visit(n, depth=0):
        if depth>14: raise Unsupported("Expresión demasiado profunda")
        def sub(node): return visit(node,depth+1)
        if isinstance(n,ast.Constant) and type(n.value) in (int,float):
            token=ast.get_source_segment(s,n)
            if not token or not re.fullmatch(r"(?:\d+(?:\.\d*)?|\.\d+)",token):
                raise Unsupported("Formato numérico no admitido")
            v=sp.Rational(token)
        elif isinstance(n,ast.Name) and n.id in NAMES:
            v=NAMES[n.id]
        elif isinstance(n,ast.UnaryOp) and isinstance(n.op,(ast.UAdd,ast.USub)):
            v=sub(n.operand)
            if isinstance(n.op,ast.USub): v=-v
        elif isinstance(n,ast.BinOp):
            a,b=sub(n.left),sub(n.right)
            if isinstance(n.op,ast.Add): v=a+b
            elif isinstance(n.op,ast.Sub): v=a-b
            elif isinstance(n.op,ast.Mult): v=a*b
            elif isinstance(n.op,ast.Div):
                if b==0: raise ZeroDivisionError()
                if b.free_symbols and not rational_variable: raise Unsupported("Se requiere verificar el dominio")
                v=a/b
            elif isinstance(n.op,ast.Pow):
                if not b.is_Integer or abs(b)>12 or (a.free_symbols and b<0 and not rational_variable):
                    raise Unsupported("Potencia fuera del dominio admitido")
                if a==0 and b<0: raise ZeroDivisionError()
                v=a**b
            else: raise Unsupported("Operación no admitida")
        elif isinstance(n,ast.Call) and isinstance(n.func,ast.Name) and n.func.id in FUNCTIONS and len(n.args)==1 and not n.keywords:
            a=sub(n.args[0])
            if a.free_symbols and (not rational_variable or n.func.id not in ("sin","cos","tan","exp")):
                raise Unsupported("Función simbólica con dominio no certificado")
            v=FUNCTIONS[n.func.id](a)
        else: raise Unsupported("Sintaxis no admitida")
        if v.has(sp.zoo,sp.nan,sp.oo,-sp.oo,sp.I) or v.is_real is False:
            raise ArithmeticError("Resultado fuera de los números reales")
        if v.count_ops()>160 or any(abs(int(n)).bit_length()>512 for n in v.atoms(sp.Integer)):
            raise Unsupported("Resultado demasiado complejo")
        return v
    return visit(root.body)

def polynomial(expr, symbols=(X,)):
    if expr.free_symbols-set(symbols): raise Unsupported("Variables no admitidas")
    try: p=sp.Poly(expr,*symbols)
    except sp.PolynomialError: raise Unsupported("No es un polinomio admitido")
    if p.total_degree()>4 or any(c.is_Rational is not True for c in p.coeffs()):
        raise Unsupported("Grado o coeficientes no admitidos")
    return p

def tex(value): return sp.latex(value)
def block(value): return "$$"+value+"$$"
def response(title, steps, answer, note=""):
    return {"text":"## "+title+"\n\n"+"\n\n".join(steps)+"\n\n**Resultado**\n\n"+block(answer)+("\n\n"+note if note else ""),
            "provider":"Python · SymPy local","verified":True}

def clean_query(raw):
    if not isinstance(raw,str) or len(raw)>512: raise Unsupported()
    s=raw.strip().strip("¿?").strip()
    s=re.sub(r"^(?:resuelve|calcula|simplifica)(?:\s+(?:paso a paso|con explicación))?\s*:\s*", "",s,flags=re.I)
    s=re.sub(r"^(?:resuelve|calcula)\s+(?=[\d(xy$\\+-])", "",s,flags=re.I)
    s=s.strip().rstrip("?").strip()
    if s.startswith("$$") and s.endswith("$$"): s=s[2:-2]
    elif s.startswith("$") and s.endswith("$"): s=s[1:-1]
    return s.strip()

def solve_query(raw):
    try:
        s=clean_query(raw)
        # Explicit statistics commands; commas/semicolons separate data, decimals use point.
        m=re.fullmatch(r"(media|promedio|mediana|varianza poblacional|desviaci[oó]n est[aá]ndar poblacional)(?:\s+de|\s*:)\s*([\d.,;+\-\s]+)",s,re.I)
        if m:
            parts=re.split(r"\s*[,;]\s*",m[2].strip())
            if not 1<=len(parts)<=100: raise Unsupported()
            if any(not re.fullmatch(r"[+-]?\d{1,10}(?:\.\d{1,8})?",p) for p in parts): raise Unsupported()
            values=[sp.Rational(p) for p in parts]; n=len(values); mean=sum(values)/n
            op=m[1].lower()
            if op in ("media","promedio"): result=mean; formula=r"\bar{x}=\frac{\sum x_i}{n}"
            elif op=="mediana":
                ordered=sorted(values); result=ordered[n//2] if n%2 else (ordered[n//2-1]+ordered[n//2])/2
                formula=r"\operatorname{Mediana}"
            else:
                variance=sum((v-mean)**2 for v in values)/n
                result=variance if op=="varianza poblacional" else sp.sqrt(variance)
                formula=r"\sigma^2=\frac{\sum(x_i-\bar{x})^2}{n}" if op=="varianza poblacional" else r"\sigma=\sqrt{\frac{\sum(x_i-\bar{x})^2}{n}}"
            return response("Estadística descriptiva",[f"Se utilizan los {n} datos indicados.",block(formula)],tex(result),"Estadística poblacional cuando corresponde. Los datos no salen del navegador.")
        m=re.fullmatch(r"([+-]?\d+(?:\.\d+)?)\s*%\s+de\s+([+-]?\d+(?:\.\d+)?)",s,re.I)
        if m:
            a,b=expression(m[1]),expression(m[2]); result=a*b/100
            return response("Porcentaje",[block(r"\frac{"+tex(a)+"}{100}"+r"\cdot "+tex(b))],tex(result))
        m=re.fullmatch(r"(derivada|deriva|integral|integra|factoriza|simplifica)(?:\s+de|\s*:)\s*(.+)",s,re.I)
        if m:
            op=m[1].lower(); a=expression(m[2]); polynomial(a)
            if op in ("derivada","deriva"):
                return response("Derivada",[block(r"\frac{d}{dx}\left("+tex(a)+r"\right)"),"Se aplica la regla de la potencia a cada término."],tex(sp.diff(a,X)))
            if op in ("integral","integra"):
                result=sp.integrate(a,X)
                if sp.expand(sp.diff(result,X)-a)!=0: raise Unsupported()
                return response("Integral indefinida",[block(r"\int "+tex(a)+r"\,dx"),"Se integra cada término; la derivada de la primitiva recupera el integrando."],tex(result)+"+C")
            result=sp.factor(a) if op=="factoriza" else sp.expand(a)
            if sp.expand(result-a)!=0: raise Unsupported()
            return response("Transformación algebraica",[block(tex(a)),"Se transforma el polinomio conservando la equivalencia."],tex(result))
        m=re.fullmatch(r"(?:l[ií]mite)\s+x\s*(?:->|→)\s*([+-]?\d+(?:\.\d+)?)\s*:\s*(.+)",s,re.I)
        if m:
            point=expression(m[1]); a=expression(m[2],rational_variable=True)
            if a.free_symbols-{X}: raise Unsupported()
            # Only report a finite two-sided limit when both one-sided limits agree.
            left=sp.limit(a,X,point,dir="-"); right=sp.limit(a,X,point,dir="+")
            if left!=right or left.has(sp.Limit,sp.zoo,sp.nan,sp.oo,-sp.oo) or left.is_real is not True: raise Unsupported()
            return response("Límite bilateral",[block(r"\lim_{x\to "+tex(point)+"} "+tex(a)),"Los límites laterales coinciden."],tex(left))
        if ";" in s and s.count("=")==2:
            eqs=s.split(";")
            if len(eqs)!=2: raise Unsupported()
            residual=[]
            for eq in eqs:
                a,b=eq.split("="); p=polynomial(expression(a)-expression(b),(X,Y))
                if p.total_degree()>1: raise Unsupported()
                residual.append(p.as_expr())
            values=sp.linsolve(residual,(X,Y))
            if not isinstance(values,sp.FiniteSet) or len(values)!=1: raise Unsupported()
            x,y=next(iter(values))
            if x.free_symbols or y.free_symbols or any(sp.simplify(v.subs({X:x,Y:y}))!=0 for v in residual): raise Unsupported()
            return response("Sistema lineal",["Se resuelve el sistema de dos ecuaciones y se sustituye el par obtenido en ambas ecuaciones."],f"x={tex(x)},\\quad y={tex(y)}")
        if s.count("=")==1:
            left,right=s.split("="); a,b=expression(left),expression(right)
            p=polynomial(a-b); residual=p.as_expr()
            if residual==0: answer=r"\mathbb{R}"; note="Identidad: todos los números reales satisfacen la ecuación."
            elif p.degree()==0: answer=r"\varnothing"; note="Contradicción: no tiene solución real."
            else:
                solutions=sp.solveset(residual,X,domain=sp.S.Reals)
                if solutions==sp.S.EmptySet: answer=r"\varnothing"; note="No tiene soluciones reales."
                elif isinstance(solutions,sp.FiniteSet):
                    if any(sp.simplify(residual.subs(X,v))!=0 for v in solutions): raise Unsupported()
                    answer=r"x\in "+tex(solutions); note="Las raíces se comprobaron por sustitución exacta."
                else: raise Unsupported()
            return response("Ecuación",["Se restan ambos miembros y se agrupan términos.",block(tex(residual)+"=0"),"Se determina el conjunto solución en los números reales."],answer,note)
        a=expression(s)
        if a.free_symbols:
            polynomial(a)
            return response("Expresión algebraica",["Se agrupan los términos semejantes."],tex(sp.expand(a)))
        return response("Cálculo exacto",["Se aplican las prioridades de las operaciones y se conservan las fracciones exactas."],tex(a))
    except (Unsupported, SyntaxError, ValueError, TypeError, OverflowError, RecursionError):
        return None
    except (ZeroDivisionError, ArithmeticError):
        return {"text":"La operación no está definida en el dominio real admitido. Revisa el denominador o el dominio.","provider":"Python · SymPy local","verified":False}
