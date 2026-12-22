def test_certifications_crud(client, auth_headers, second_user_headers):
    # Create certification
    create_res = client.post("/api/certifications", headers=auth_headers, json={
        "title": "AWS Certified Cloud Practitioner",
        "issuing_organization": "Amazon Web Services",
        "completion_date": "2026-06",
        "credential_url": "https://www.credly.com/example"
    })
    assert create_res.status_code == 201
    cert_id = create_res.json()["id"]

    # List certifications
    list_res = client.get("/api/certifications", headers=auth_headers)
    assert list_res.status_code == 200
    assert any(c["id"] == cert_id for c in list_res.json())

    # Update certification
    upd_res = client.put(f"/api/certifications/{cert_id}", headers=auth_headers, json={
        "title": "AWS Cloud Practitioner (Verified)"
    })
    assert upd_res.status_code == 200
    assert upd_res.json()["title"] == "AWS Cloud Practitioner (Verified)"

    # Tenant isolation check
    other_del = client.delete(f"/api/certifications/{cert_id}", headers=second_user_headers)
    assert other_del.status_code == 404

    # Delete certification
    del_res = client.delete(f"/api/certifications/{cert_id}", headers=auth_headers)
    assert del_res.status_code == 204


def test_profile_and_career_goal_sync(client, auth_headers):
    # Update career_interest via profile
    res = client.put("/api/profile", headers=auth_headers, json={
        "career_interest": "Data Scientist"
    })
    assert res.status_code == 200
    assert res.json()["career_interest"] == "Data Scientist"

    # Verify CareerGoal synced
    goals = client.get("/api/career/goals", headers=auth_headers).json()
    assert goals[0]["target_role"] == "Data Scientist"

    # Run skill gap analysis for Data Scientist (previously missing in seed data!)
    gap_res = client.post("/api/analysis/skill-gap", headers=auth_headers, json={
        "target_role": "Data Scientist"
    })
    assert gap_res.status_code == 200
    assert gap_res.json()["target_role"] == "Data Scientist"
    assert gap_res.json()["total_required_skills"] >= 6


def test_dynamic_roadmap_custom_tasks_and_regenerate(client, auth_headers):
    gen_res = client.post("/api/roadmap/generate?target_role=Data Scientist&force_regenerate=true", headers=auth_headers)
    assert gen_res.status_code == 200
    roadmap = gen_res.json()
    assert roadmap["target_role"] == "Data Scientist"
    assert len(roadmap["tasks"]) >= 6
    assert all(t["due_date"] for t in roadmap["tasks"])

    # Add custom task
    add_res = client.post(f"/api/roadmap/{roadmap['id']}/tasks", headers=auth_headers, json={
        "phase": "Phase 4: Placement & Interview Prep",
        "title": "Practice SQL Window Functions",
        "description": "Solve 15 LeetCode SQL problems",
        "priority": "High",
        "duration_weeks": 1,
        "due_date": "2026-12-31"
    })
    assert add_res.status_code == 201
    custom_task_id = add_res.json()["id"]

    # Update to In Progress
    upd_res = client.put(f"/api/roadmap/tasks/{custom_task_id}", headers=auth_headers, json={
        "status": "In Progress"
    })
    assert upd_res.status_code == 200
    assert upd_res.json()["status"] == "In Progress"

    # Delete custom task
    del_res = client.delete(f"/api/roadmap/tasks/{custom_task_id}", headers=auth_headers)
    assert del_res.status_code == 204


def test_project_recommendations_and_resources_for_gaps(client, auth_headers):
    rec_res = client.get("/api/resources/projects?role=Data Scientist", headers=auth_headers)
    assert rec_res.status_code == 200
    recs = rec_res.json()["recommendations"]
    assert len(recs) >= 2
    assert "matched_missing_skills" in recs[0]
    assert "already_saved" in recs[0]

    # Resources with for_gaps filter
    res_gaps = client.get("/api/resources?for_gaps=true", headers=auth_headers)
    assert res_gaps.status_code == 200
    assert len(res_gaps.json()) >= 1


def test_interview_category_filter_and_delete(client, auth_headers):
    gen_res = client.post("/api/interview/generate", json={
        "target_role": "Data Scientist",
        "category": "HR Interview",
        "difficulty": "Beginner"
    })
    assert gen_res.status_code == 200
    qs = gen_res.json()
    assert len(qs) >= 1
    assert qs[0]["category"] == "HR Interview"

    eval_res = client.post("/api/interview/evaluate", headers=auth_headers, json={
        "target_role": "Data Scientist",
        "category": "HR Interview",
        "difficulty": "Beginner",
        "question": qs[0]["question"],
        "student_answer": "In that situation I diagnosed the bottleneck using logs and profiling, tasked myself with refactoring the slow SQL query with a proper index, and the result reduced API latency by 70 percent.",
        "hint": qs[0]["hint"],
        "model_answer": qs[0]["model_answer"]
    })
    assert eval_res.status_code == 200
    data = eval_res.json()
    assert data["score"] >= 60.0
    session_id = data["session_id"]
    assert session_id is not None

    del_res = client.delete(f"/api/interview/history/{session_id}", headers=auth_headers)
    assert del_res.status_code == 204


def test_working_professional_and_dashboard_charts(client):
    reg_res = client.post("/api/auth/register", json={
        "name": "Priya Professional",
        "email": "priya.testpro@byteforce.edu",
        "password": "Password123!",
        "user_type": "working_professional",
        "company": "TechNova Solutions",
        "current_role": "Backend Engineer",
        "experience_years": 3.5,
        "industry": "FinTech / Banking",
        "career_interest": "AI/ML Engineer"
    })
    assert reg_res.status_code == 201
    token = reg_res.json()["access_token"]
    assert reg_res.json()["user"]["user_type"] == "working_professional"
    headers = {"Authorization": f"Bearer {token}"}

    # Verify profile fields persisted
    prof = client.get("/api/profile", headers=headers).json()
    assert prof["user_type"] == "working_professional"
    assert prof["company"] == "TechNova Solutions"
    assert prof["current_role"] == "Backend Engineer"
    assert prof["experience_years"] == 3.5

    # Verify dashboard returns all chart datasets
    dash = client.get("/api/dashboard/summary", headers=headers).json()
    assert dash["user_type"] == "working_professional"
    assert len(dash["readiness_breakdown"]) == 5
    assert len(dash["skill_level_distribution"]) == 3
    assert len(dash["verification_split"]) == 2
    assert len(dash["roadmap_status_breakdown"]) == 3
    assert len(dash["projects_status_breakdown"]) == 3
    assert "radar_data" in dash
    assert "assessment_trend" in dash
    assert "gap_history_trend" in dash


def test_simple_login_any_identifier(client):
    res = client.post("/api/auth/simple-login", json={
        "identifier": "2628mca0163",
        "user_type": "student"
    })
    assert res.status_code == 200
    body = res.json()
    assert "access_token" in body
    assert body["user"]["name"] == "2628mca0163"
    assert body["user"]["user_type"] == "student"

    # Re-login with same identifier returns the same account
    res2 = client.post("/api/auth/simple-login", json={
        "identifier": "2628mca0163",
        "user_type": "working_professional"
    })
    assert res2.status_code == 200
    assert res2.json()["user"]["id"] == body["user"]["id"]
    assert res2.json()["user"]["user_type"] == "working_professional"
