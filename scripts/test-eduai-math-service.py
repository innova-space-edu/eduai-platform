import importlib.util, pathlib, unittest, os, sys
from unittest.mock import patch
from fastapi import HTTPException
p=pathlib.Path(__file__).resolve().parents[1]/"services/whiteboard-math-engine/main.py"
spec=importlib.util.spec_from_file_location("math_service",p)
m=importlib.util.module_from_spec(spec);sys.modules[spec.name]=m;spec.loader.exec_module(m)
class ServiceTests(unittest.TestCase):
    def test_auth(self):
        with patch.dict(os.environ,{"WHITEBOARD_MATH_ENGINE_TOKEN":""}):
            with self.assertRaises(HTTPException) as ctx:m.authorize(None)
            self.assertEqual(ctx.exception.status_code,503)
        with patch.dict(os.environ,{"WHITEBOARD_MATH_ENGINE_TOKEN":"test-token"}):
            with self.assertRaises(HTTPException) as ctx:m.authorize(None)
            self.assertEqual(ctx.exception.status_code,401)
            m.authorize("Bearer test-token")
            r=m.calculate_route(m.CalculateRequest(message="2x+5=17"),"Bearer test-token")
            self.assertEqual(r["provider"],"Python · SymPy servidor")
            self.assertTrue(r["verified"])
    def test_equations(self):
        for source in ("x=x","x=x+1","x^2+1=0","2x+5=17"):
            r=m.solve_symbolic(m.SolveRequest(latex=source))
            self.assertTrue(r.verified,source)
        self.assertIsNone(m.expressions_equivalent("x/x=1","x=x"))
        self.assertTrue(m.expressions_equivalent("x^2=0","x=0"))
        r=m.solve_symbolic(m.SolveRequest(latex="2x+5=17",lines=["2x+5=17","x=7"],mode="verify"))
        self.assertFalse(r.verified)
    def test_rejected(self):
        for source in ("__import__('os').system('id')","x/x=1","sqrt(x)^2=x","2^999999"):
            with self.subTest(source=source):
                with self.assertRaises(Exception):m.parse_equation(source)
if __name__=="__main__":unittest.main(verbosity=2)
