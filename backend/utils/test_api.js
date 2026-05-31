import axios from "axios";

async function run() {
  try {
    // 1. Log in
    const loginRes = await axios.post("http://localhost:5000/api/auth/login", {
      email: "pm@projecthealth.local",
      password: "Password123!"
    });
    const token = loginRes.data.token;
    console.log("Logged in successfully. Token received.");

    // 2. Get projects
    const projectsRes = await axios.get("http://localhost:5000/api/projects", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const projects = projectsRes.data;
    console.log(`Found ${projects.length} projects.`);
    const erpProject = projects.find(p => p.name.includes("ERP")) || projects[0];
    console.log(`Analyzing project: ${erpProject.name} (${erpProject._id})`);

    // 3. Trigger health analysis
    const analyzeRes = await axios.post(`http://localhost:5000/api/projects/${erpProject._id}/analyze-health`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log("\n--- Analysis Result ---");
    console.log(JSON.stringify(analyzeRes.data, null, 2));

  } catch (error) {
    console.error("Error running test:", error.response?.data || error.message);
  }
}

run();
