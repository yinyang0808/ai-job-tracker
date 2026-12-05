
const btn = document.getElementById("saveBtn");
const statusDiv = document.getElementById("status");

btn.addEventListener("click", async () => {

  btn.disabled = true;
  btn.textContent = "Scraping...";
  statusDiv.textContent = "Reading job posting...";

  try {

    // 1. Find the active Chrome tab
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab?.id || !/^https?:\/\//.test(tab.url || "")) {
      throw new Error("Open a job posting page first.");
    }

    // 2. Request job data from content.js
    const jobData = await chrome.tabs.sendMessage(tab.id, {
      type: "GET_JOB_DATA"
    });

    if (!jobData || !jobData.jd?.trim()) {
      throw new Error("Could not extract job posting text.");
    }

    jobData.url = jobData.url || tab.url;

    console.log("Scraped job data:", jobData);

    // 3. Request analysis and saving from background.js
    btn.textContent = "Processing...";
    statusDiv.textContent = "Analyzing and saving to Notion...";

    const response = await chrome.runtime.sendMessage({
      type: "SAVE_JOB",
      body: jobData
    });

    // 4. Check the result
    if (!response?.ok) {
      throw new Error(
        response?.stage
          ? `${response.stage}: ${response.err}`
          : response?.err || "Failed to save job."
      );
    }

    // 5. Update UI on success
    btn.textContent = "Saved ✓";
    btn.classList.add("saved");
    statusDiv.textContent = "Saved to Notion!";

    console.log("Notion response:", response);

  } catch (err) {

    // 6. Update UI on failure
    console.error("Job Tracker error:", err);

    btn.textContent = "Save this job";
    btn.disabled = false;
    statusDiv.textContent = err.message;

  }

});
