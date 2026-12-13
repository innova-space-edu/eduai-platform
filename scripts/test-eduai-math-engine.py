import importlib.util
import pathlib
import unittest
import sympy as sp

spec=importlib.util.spec_from_file_location("eduai_math",pathlib.Path(__file__).resolve().parents[1]/"public/eduai-math-engine.py")
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

class MathEngineTests(unittest.TestCase):
    def answer(self,query,expected):
        result=m.solve_query(query)
        self.assertIsNotNone(result,query)
        self.assertTrue(result["verified"],query)
        self.assertIn("$$"+expected+"$$",result["text"],query)
        self.assertEqual(result["provider"],"Python · SymPy local")

    def test_exact_numeric(self):
        for query,expected in [("2+3*4","14"),("1/3+1/6",r"\frac{1}{2}"),("-2^2","-4"),("2^-2",r"\frac{1}{4}"),("0.1+0.2",r"\frac{3}{10}"),("25 % de 80","20"),("sqrt(81)","9"),(r"\frac{3}{4}+\frac{1}{4}","1"),("3(2+4)","18")]:
            with self.subTest(query=query): self.answer(query,expected)
    def test_algebra(self):
        self.answer("Resuelve paso a paso: 2x+5=17",r"x\in \left\{6\right\}")
        self.answer("x^2=4",r"x\in \left\{-2, 2\right\}")
        self.answer("x=x",r"\mathbb{R}")
        self.answer("x=x+1",r"\varnothing")
        self.answer("x^2+1=0",r"\varnothing")
        self.answer("x+y=5; x-y=1",r"x=3,\quad y=2")
        self.answer("factoriza: x^2-4",r"\left(x - 2\right) \left(x + 2\right)")
    def test_calculus(self):
        self.answer("derivada: x^3+2x",r"3 x^{2} + 2")
        self.answer("integral: 2x",r"x^{2}+C")
        self.answer("límite x->0: sin(x)/x","1")
    def test_stats(self):
        self.answer("media: 2,4,6","4")
        self.answer("mediana: 1,3,5,9","4")
        self.answer("varianza poblacional: 1,3","1")
        self.answer("desviación estándar poblacional: 1,3","1")
    def test_no_false_certification(self):
        for query in ["resuelve un problema sobre 2x=5","x/x=1","sqrt(x)^2=x","x^5=1","x+y=2","x+y=2;x+y=3","2^1000000000","().__class__","__import__('os').system('id')","2**(2**10)","calcula 3+5 y escribe una guía","media: 1;foo;3","límite x->0: 1/x"]:
            with self.subTest(query=query): self.assertIsNone(m.solve_query(query))
        self.assertFalse(m.solve_query("1/0")["verified"])
        self.assertFalse(m.solve_query("sqrt(-1)")["verified"])


    def test_advanced(self):
        for q,answer in [("determinante: 1,2;3,4","-2"),("producto escalar: 1,2,3 | 4,5,6","32"),("distancia: 0,0 | 3,4","5"),("integral definida 0 a 2: x","2"),("combinaciones: 5,2","10"),("permutaciones: 5,2","20"),("binomial: 3,1/2,1",r"\frac{3}{8}"),("normal acumulada: 0,1,0",r"\frac{1}{2}"),("varianza muestral: 1,3","2")]:
            with self.subTest(q=q):self.answer(q,answer)
        for q in ["inversa: 1,2;3,4","producto matricial: 1,2;3,4 | 2,0;0,2","inecuación: 2x+1<5","regresión lineal: 1,2;2,4;3,6","histograma: 1,2,3,4,5","dispersión: 1,2;2,4"]:
            with self.subTest(q=q):self.assertTrue(m.solve_query(q)["verified"])
        for q in ["determinante: 1,2,3","binomial: 2,2,1","normal acumulada: 0,0,1","producto vectorial: 1,2 | 2,3","regresión lineal: 1,2;1,3","determinante: __import__('os')"]:
            with self.subTest(q=q):self.assertIsNone(m.solve_query(q))
        self.assertFalse(m.solve_query("inversa: 1,2;2,4")["verified"])
        self.assertTrue(m.solve_query("verifica pasos: 3x+5=20;3x=15;x=5")["verified"])
        bad=m.solve_query("verifica pasos: 3x+5=20;3x=25;x=5")
        self.assertFalse(bad["verified"]);self.assertIn("paso 2",bad["text"])
    def test_generation(self):
        for family in ("linear","fractions","percentages","quadratic","mean","binomial"):
            for seed in range(5):
                req={"family":family,"counts":{"mc":5,"tf":3,"dev":4},"seed":seed,"difficulty":"mixto"}
                qs=m.generate_exercises(req)
                self.assertEqual(len(qs),12)
                self.assertEqual(len(set(q["question"] for q in qs)),12)
                for q in qs:
                    self.assertTrue(q["solutionSteps"])
                    self.assertTrue(q["expectedLatex"])
                    if q["type"]=="multiple_choice":
                        self.assertEqual(len(set(q["options"])),4)
                        self.assertEqual(q["options"][q["correctAnswer"]],q["expectedLatex"])
                    if q["type"]=="development":self.assertEqual(sum(r["points"] for r in q["rubric"]),q["maxPoints"])
        with self.assertRaises(m.Unsupported):m.generate_exercises({"family":"linear","counts":{"mc":31}})

if __name__=="__main__": unittest.main(verbosity=2)
