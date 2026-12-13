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


def scalar(raw):
    value=expression(raw)
    if value.free_symbols or value.is_Rational is not True: raise Unsupported()
    return value

def vector(raw):
    parts=raw.strip().split(",")
    if not 1<=len(parts)<=8: raise Unsupported()
    return [scalar(p) for p in parts]

def matrix(raw):
    rows=[vector(row) for row in raw.split(";")]
    if not 1<=len(rows)<=5 or len(rows[0])>5 or any(len(row)!=len(rows[0]) for row in rows): raise Unsupported()
    return sp.Matrix(rows)

def chart(result, spec):
    fence=chr(96)*3
    result["text"]+="\n\n"+fence+"eduai-chart\n"+json.dumps(spec)+"\n"+fence
    return result

def advanced_query(s):
    m=re.fullmatch(r"(determinante|inversa|transpuesta|rango)(?:\s+matriz)?\s*:\s*(.+)",s,re.I)
    if m:
        a=matrix(m[2]); op=m[1].lower()
        if op in ("determinante","inversa") and a.rows!=a.cols: raise Unsupported()
        if op=="inversa" and a.det()==0:
            return {"text":"La matriz es singular; no tiene inversa.","provider":"Python · SymPy local","verified":False}
        value={"determinante":lambda:a.det(),"inversa":lambda:a.inv(),"transpuesta":lambda:a.T,"rango":lambda:a.rank()}[op]()
        if op=="inversa" and a*value!=sp.eye(a.rows): raise Unsupported()
        return response("Álgebra lineal",[block(tex(a)),"Se realiza la operación matricial exacta."],tex(value))
    m=re.fullmatch(r"(producto matricial|suma matricial)\s*:\s*(.+?)\s*\|\s*(.+)",s,re.I)
    if m:
        a,b=matrix(m[2]),matrix(m[3]); product=m[1].lower()=="producto matricial"
        if (product and a.cols!=b.rows) or (not product and a.shape!=b.shape):raise Unsupported()
        return response("Operación matricial",[block(tex(a)+(r"\cdot " if product else "+")+tex(b))],tex(a*b if product else a+b))
    m=re.fullmatch(r"(producto escalar|producto vectorial|distancia)\s*:\s*(.+?)\s*\|\s*(.+)",s,re.I)
    if m:
        a,b=sp.Matrix(vector(m[2])),sp.Matrix(vector(m[3]))
        if a.shape!=b.shape: raise Unsupported()
        op=m[1].lower()
        if op=="producto vectorial":
            if a.rows!=3: raise Unsupported()
            value=a.cross(b)
        elif op=="producto escalar": value=a.dot(b)
        else: value=sp.sqrt((a-b).dot(a-b))
        return response("Vectores",[block(tex(a)+r",\quad "+tex(b)),"Se calculan las componentes con aritmética exacta."],tex(value))
    m=re.fullmatch(r"(?:inecuaci[oó]n\s*:\s*)?([0-9xy.()+*/^\s-]+?)(<=|>=|≤|≥|<|>)([0-9xy.()+*/^\s-]+)",s,re.I)
    if m:
        a,b=expression(m[1]),expression(m[3]); p=polynomial(a-b)
        if p.degree()>2 or not p.as_expr().free_symbols:raise Unsupported()
        rel={"<":sp.Lt,">":sp.Gt,"<=":sp.Le,"≥":sp.Ge,"≤":sp.Le,">=":sp.Ge}[m[2]](a,b)
        result=sp.solve_univariate_inequality(rel,X,relational=False)
        return response("Inecuación real",[block(tex(rel)),"Se determina el conjunto de valores reales que satisface la desigualdad."],r"x\in "+tex(result))
    m=re.fullmatch(r"integral definida\s+([+-]?\d+(?:\.\d+)?)\s+a\s+([+-]?\d+(?:\.\d+)?)\s*:\s*(.+)",s,re.I)
    if m:
        a,b=scalar(m[1]),scalar(m[2]); p=polynomial(expression(m[3])).as_expr()
        primitive=sp.integrate(p,X)
        if sp.expand(sp.diff(primitive,X)-p)!=0:raise Unsupported()
        return response("Integral definida",[block(r"\int_{"+tex(a)+"}^{"+tex(b)+"}"+tex(p)+r"\,dx"),block("F(x)="+tex(primitive))],tex(primitive.subs(X,b)-primitive.subs(X,a)))
    m=re.fullmatch(r"(combinaciones|permutaciones)\s*:\s*(\d{1,3})\s*,\s*(\d{1,3})",s,re.I)
    if m:
        n,k=int(m[2]),int(m[3])
        if not 0<=k<=n<=100:raise Unsupported()
        combinations=m[1].lower()=="combinaciones"
        val=sp.binomial(n,k)*(1 if combinations else sp.factorial(k))
        return response("Combinatoria",[block(r"\binom{"+str(n)+"}{"+str(k)+"}"+("" if combinations else r"\cdot "+str(k)+"!"))],tex(val))
    m=re.fullmatch(r"binomial\s*:\s*(\d{1,3})\s*,\s*([0-9./]+)\s*,\s*(\d{1,3})",s,re.I)
    if m:
        n,k=int(m[1]),int(m[3]); p=scalar(m[2])
        if not 0<=k<=n<=100 or not 0<=p<=1:raise Unsupported()
        v=sp.binomial(n,k)*p**k*(1-p)**(n-k)
        return response("Distribución binomial",[block(r"P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}"),f"Probabilidad de exactamente {k} éxitos en {n} ensayos independientes."],tex(v),f"Aproximación decimal: {float(v):.8g}.")
    m=re.fullmatch(r"normal acumulada\s*:\s*(.+?),\s*(.+?),\s*(.+)",s,re.I)
    if m:
        mu,sigma,z=map(scalar,m.groups())
        if sigma<=0:raise Unsupported()
        v=(1+sp.erf((z-mu)/(sigma*sp.sqrt(2))))/2
        return response("Distribución normal",[block(r"P(X\leq z)=\Phi\left(\frac{z-\mu}{\sigma}\right)")],tex(v),f"Aproximación decimal: {float(v.evalf(15)):.8g}.")
    m=re.fullmatch(r"(varianza muestral|desviaci[oó]n est[aá]ndar muestral|regresi[oó]n lineal|histograma|dispersi[oó]n)\s*:\s*(.+)",s,re.I)
    if m:
        op=m[1].lower()
        if op.startswith(("regresi","dispersi")):
            pairs=[vector(row) for row in m[2].split(";")]
            if not 2<=len(pairs)<=20 or any(len(p)!=2 for p in pairs):raise Unsupported()
            xs,ys=zip(*pairs); mx=sum(xs)/len(xs); my=sum(ys)/len(ys)
            den=sum((x-mx)**2 for x in xs)
            if op.startswith("regresi"):
                if den==0:raise Unsupported()
                a=sum((x-mx)*(y-my) for x,y in pairs)/den;b=my-a*mx
                result=response("Regresión lineal por mínimos cuadrados",["Se minimiza la suma de cuadrados de los residuos."],r"\hat y="+tex(a*X+b))
            else:result=response("Diagrama de dispersión",["Cada par representa una observación."],str(len(pairs))+r"\ \text{observaciones}")
            points=[[float(x),float(y)] for x,y in pairs]
            if any(abs(v)>=1e6 for p in points for v in p):raise Unsupported()
            return chart(result,{"type":"scatter","title":"Datos observados","points":points})
        parts=m[2].split(",")
        if not 2<=len(parts)<=50:raise Unsupported()
        vals=[scalar(p) for p in parts]; n=len(vals); mean=sum(vals)/n
        if op=="histograma":
            lo,hi=min(vals),max(vals)
            width=(hi-lo)/5 if hi!=lo else sp.Integer(1)
            counts=[0]*5
            for v in vals:counts[min(4,int((v-lo)/width))]+=1
            labels=[f"{float(lo+i*width):.4g}–{float(lo+(i+1)*width):.4g}" for i in range(5)]
            return chart(response("Histograma",["Cinco intervalos de igual amplitud; el último incluye el extremo superior."],str(n)+r"\ \text{datos}"),{"type":"bar","title":"Frecuencias por intervalo","labels":labels,"values":counts})
        variance=sum((v-mean)**2 for v in vals)/(n-1)
        return response("Estadística muestral",[block(r"s^2=\frac{\sum(x_i-\bar{x})^2}{n-1}")],tex(variance if op=="varianza muestral" else sp.sqrt(variance)))
    return None

def check_procedure(raw):
    lines=raw.split(";")
    if not 2<=len(lines)<=12:raise Unsupported()
    def form(line):
        if line.count("=")!=1:raise Unsupported()
        a,b=line.split("=");p=polynomial(expression(a)-expression(b))
        return sp.solveset(p.as_expr(),X,domain=sp.S.Reals)
    sets=[form(line) for line in lines]
    if any(not isinstance(s,sp.FiniteSet) and s not in (sp.S.Reals,sp.S.EmptySet) for s in sets):raise Unsupported()
    steps=["Paso 1: ecuación de referencia. "+block(tex(sets[0]))]
    first_error=None
    for i in range(1,len(sets)):
        equal=sets[i]==sets[i-1]
        if not equal and first_error is None:first_error=i+1
        steps.append(f"Paso {i+1}: "+("conserva el conjunto solución." if equal else "cambia el conjunto solución.")+" "+block(tex(sets[i])))
    result=response("Verificación de procedimiento",steps,tex(sets[0]),"Se comparan conjuntos solución reales; no se certifican justificaciones omitidas.")
    result["verified"]=first_error is None
    if first_error:result["text"]+=f"\n\n**Primera transición incorrecta: paso {first_error}.**"
    return result

def solve_query(raw):
    try:
        s=clean_query(raw)
        if s.lower().startswith('verifica pasos:'):return check_procedure(s.split(':',1)[1])
        advanced=advanced_query(s)
        if advanced is not None:return advanced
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
            return response("Estadística descriptiva",[f"Se utilizan los {n} datos indicados.",block(formula)],tex(result),"Estadística poblacional cuando corresponde. No se requiere un modelo de IA.")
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

def generate_exercises(request):
    """Fixed deterministic authoring routine, no model output or user code execution."""
    import random
    if not isinstance(request,dict):raise Unsupported()
    family=request.get("family")
    counts=request.get("counts",{})
    if family not in ("linear","fractions","percentages","quadratic","mean","binomial"):raise Unsupported()
    if not isinstance(counts,dict) or any(type(counts.get(k,0)) is not int or counts.get(k,0)<0 for k in ("mc","tf","dev")):raise Unsupported()
    total=sum(counts.get(k,0) for k in ("mc","tf","dev"))
    if not 1<=total<=30:raise Unsupported()
    seed=request.get("seed",0)
    if type(seed) is not int or not 0<=seed<=2**32-1:raise Unsupported()
    rng=random.Random(seed)
    level=request.get("difficulty","medio")
    if level not in ("facil","medio","dificil","mixto"):raise Unsupported()
    seen=set(str(v) for v in request.get("existing",[])[:200])
    out=[]
    for kind in ("mc","tf","dev"):
        for _ in range(counts.get(kind,0)):
            for attempt in range(200):
                n={"facil":5,"medio":12,"dificil":20,"mixto":rng.choice([5,12,20])}[level]
                a=rng.randint(2,n); b=rng.randint(1,n); x=rng.randint(1,n)*(rng.choice([-1,1]) if n>5 and family=="linear" else 1)
                if family=="linear":
                    c=a*x+b; prompt="Resuelve la ecuación $"+f"{a}x+{b}={c}"+"$."; answer=sp.Integer(x)
                    steps=[block(f"{a}x={c}-{b}"),block(f"{a}x={a*x}"),block("x="+tex(answer))]
                    if sp.solveset(expression(f"{a}x+{b}-{c}"),X,domain=sp.S.Reals)!=sp.FiniteSet(answer):raise Unsupported()
                elif family=="fractions":
                    d=rng.randint(2,n+2); e=rng.randint(2,n+2)
                    answer=sp.Rational(a,d)+sp.Rational(b,e)
                    prompt="Calcula $"+r"\frac{"+str(a)+"}{"+str(d)+"}+"+r"\frac{"+str(b)+"}{"+str(e)+"}$."
                    steps=[block(r"\frac{"+str(a*e+b*d)+"}{"+str(d*e)+"}"),block(tex(answer))]
                elif family=="percentages":
                    p=rng.choice([5,10,15,20,25,30,40,50,60,75]); base=10*a+b
                    answer=sp.Rational(p*base,100)
                    prompt=f"Calcula el {p}% de {base}."
                    steps=[block(r"\frac{"+str(p)+"}{100}"+r"\cdot "+str(base)),block(tex(answer))]
                elif family=="quadratic":
                    a=rng.randint(1,n); b=rng.randint(1,n)
                    poly=sp.expand((X-a)*(X+b)); answer=sp.Integer(a)
                    prompt="Determina la solución positiva de $"+tex(poly)+"=0$."
                    steps=[block(tex(sp.factor(poly))+"=0"),block(r"x\in "+tex(sp.FiniteSet(a,-b))),"La única solución positiva es "+block(tex(answer))]
                    if sp.solveset(poly,X,domain=sp.S.Reals)!=sp.FiniteSet(a,-b):raise Unsupported()
                elif family=="mean":
                    vals=[rng.randint(1,n*2) for _ in range(4)]
                    answer=sp.Rational(sum(vals),len(vals))
                    prompt="Calcula la media aritmética de "+", ".join(map(str,vals))+"."
                    steps=[block(r"\frac{"+ "+".join(map(str,vals))+"}{4}"),block(tex(answer))]
                else:
                    trials=rng.randint(2,8); k=rng.randint(0,trials); p=rng.choice([sp.Rational(1,2),sp.Rational(1,4),sp.Rational(3,4)])
                    answer=sp.binomial(trials,k)*p**k*(1-p)**(trials-k)
                    prompt=f"En {trials} ensayos independientes con probabilidad de éxito "+"$"+tex(p)+"$"+f", calcula la probabilidad de exactamente {k} éxitos."
                    steps=[block(r"\binom{"+str(trials)+"}{"+str(k)+"}("+tex(p)+")^{"+str(k)+"}(1-"+tex(p)+")^{"+str(trials-k)+"}"),block(tex(answer))]
                if kind=="tf":
                    proposed=answer if rng.randrange(2)==0 else (answer/2 if family=="binomial" and answer>0 else answer+1)
                    stem=prompt+" La respuesta es $"+tex(proposed)+"$. ¿Verdadero o falso?"
                else:stem=prompt
                if stem not in seen:break
            else:raise Unsupported("No hay suficientes variantes")
            seen.add(stem)
            expected="$"+tex(answer)+"$"
            explanation="Resultado exacto calculado con Python: "+expected+"."
            q={"question":stem,"expectedLatex":expected,"modelAnswer":"\n".join(steps),"solutionSteps":steps,"explanation":explanation,"pedagogicalMode":"aplicacion","oaCodes":[]}
            if kind=="tf":
                truth=proposed==answer
                q.update(type="true_false",options=["Verdadero","Falso"],correctAnswer=0 if truth else 1,answerText="Verdadero" if truth else "Falso",selectionPoints=1,justificationMaxPoints=2,maxPoints=3)
            elif kind=="mc":
                options=[answer,answer+1,answer+2,answer-1]
                if family=="binomial":
                    options=[answer]+[sp.Rational(i,10) for i in rng.sample(range(11),11) if sp.Rational(i,10)!=answer][:3]
                if len(set(options))!=4:raise Unsupported()
                rng.shuffle(options)
                q.update(type="multiple_choice",options=["$"+tex(v)+"$" for v in options],correctAnswer=options.index(answer),answerText=expected,maxPoints=1)
            else:q.update(type="development",responseMode="math_steps",rubric=[{"criteria":"Plantea la operación o ecuación correspondiente.","points":1},{"criteria":"Desarrolla correctamente las operaciones y justifica el procedimiento.","points":2},{"criteria":"Obtiene el resultado exacto "+expected+".","points":1}],maxPoints=4)
            out.append(q)
    return out
