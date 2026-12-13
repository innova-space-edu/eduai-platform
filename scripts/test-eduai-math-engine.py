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

if __name__=="__main__": unittest.main(verbosity=2)
