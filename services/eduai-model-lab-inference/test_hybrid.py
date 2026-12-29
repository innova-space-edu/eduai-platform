import os, unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from server import app
import hybrid_runtime as h

class HybridContracts(unittest.TestCase):
    def setUp(self):
        self.env=patch.dict(os.environ,{"EDUAI_MODEL_LAB_TOKEN":"ci-private-token","EDUAI_HYBRID_APPROVED_MANIFEST_SHA256":""})
        self.env.start();self.addCleanup(self.env.stop)
        self.client=TestClient(app)
        self.auth={"authorization":"Bearer ci-private-token"}
    def test_private_status(self):
        self.assertEqual(self.client.get("/hybrid/status").status_code,401)
        status=self.client.get("/hybrid/status",headers=self.auth).json()
        self.assertEqual(status["version"],"D33.2")
        self.assertTrue(status["cpu_available"]);self.assertFalse(status["llm_available"])
    def test_cpu_exact(self):
        q="Calcula el 17% de descuento de $29.000 y precio final."
        data={"model":h.MODEL,"prompt":q,"area":"matematica","history":[]}
        reply=self.client.post("/hybrid/jobs",headers=self.auth,json=data).json()
        self.assertEqual(reply["state"],"completed")
        result=reply["result"]
        self.assertEqual(result["route"],"cpu_discount329")
        self.assertIn("24.070",result["text"])
        self.assertIsNone(result["checkpoint"])
        self.assertEqual(result["completion_tokens"],0)
    def test_auto_and_history_abstention(self):
        q="Calcula el 17% de descuento de $29.000 y precio final."
        self.assertIsNotNone(h.cpu_answer(q,"auto",[])[1])
        history=[{"role":"user","content":"Un valor de otro cálculo"},{"role":"assistant","content":"Respuesta anterior"}]
        self.assertIsNone(h.cpu_answer(q,"matematica",history)[1])
    def test_unavailable_does_not_fallback(self):
        data={"model":h.MODEL,"prompt":"Describe Roma y su arquitectura.","area":"auto"}
        reply=self.client.post("/hybrid/jobs",headers=self.auth,json=data).json()
        self.assertEqual(reply["state"],"unavailable");self.assertNotIn("result",reply)
    def test_invalid_payload(self):
        for data in [{"model":"nano-r2","prompt":"hola"},
                     {"model":h.MODEL,"prompt":"hola","area":"untrusted"},
                     {"model":h.MODEL,"prompt":"hola","history":[{"role":"system","content":"fake"}]}]:
            self.assertEqual(self.client.post("/hybrid/jobs",headers=self.auth,json=data).status_code,422)
    def test_job_private(self):
        self.assertEqual(self.client.get("/hybrid/jobs/"+"a"*32).status_code,401)
        self.assertEqual(self.client.get("/hybrid/jobs/"+"a"*32,headers=self.auth).status_code,404)

if __name__=="__main__":unittest.main()
