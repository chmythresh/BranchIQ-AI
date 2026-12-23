from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_root():
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["application"] == "BranchIQ AI"


def test_health():
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert response.json()["components"]["api"] == "operational"


def test_swagger():
    response = client.get("/docs")

    assert response.status_code == 200


def test_openapi():
    response = client.get("/openapi.json")

    assert response.status_code == 200
    assert "/api/v1/health" in response.json()["paths"]


def test_invalid_endpoint():
    response = client.get("/invalid-endpoint")

    assert response.status_code == 404
