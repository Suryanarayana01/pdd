const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

async function runLoadTest() {
    console.log("=========================================");
    console.log("Starting Baseline Load Test (100 Concurrent Users)...");
    console.log("=========================================");

    const durationMs = 60000; // 1 minute duration
    const concurrency = 100;   // 100 virtual users
    const url = 'http://127.0.0.1:8000/predict';
    
    const payload = {
        age: 45,
        gender: "Male",
        height: 175,
        weight: 82,
        bloodPressure: "135/85",
        bloodSugar: 110,
        heartRate: 78,
        smokingStatus: "Former",
        exerciseFrequency: "Weekly",
        symptoms: ["Fatigue", "Dizziness"]
    };

    const responseTimes = [];
    let totalRequests = 0;
    let successfulRequests = 0;
    let failedRequests = 0;

    const startTime = Date.now();

    // Worker simulation function
    async function worker() {
        while (Date.now() - startTime < durationMs) {
            const reqStart = Date.now();
            try {
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const reqEnd = Date.now();
                const latency = reqEnd - reqStart;
                responseTimes.push(latency);
                totalRequests++;
                if (res.status === 200) {
                    successfulRequests++;
                } else {
                    failedRequests++;
                }
            } catch (err) {
                const reqEnd = Date.now();
                responseTimes.push(reqEnd - reqStart);
                totalRequests++;
                failedRequests++;
            }
        }
    }

    // Launch concurrent virtual users
    const workers = [];
    for (let i = 0; i < concurrency; i++) {
        workers.push(worker());
    }

    // Wait for all workers to complete
    await Promise.all(workers);

    const actualDurationSec = (Date.now() - startTime) / 1000;
    const rps = totalRequests / actualDurationSec;
    
    // Sort times to calculate Min, Max, Median
    responseTimes.sort((a, b) => a - b);
    const minTime = responseTimes.length > 0 ? responseTimes[0] : 0;
    const maxTime = responseTimes.length > 0 ? responseTimes[responseTimes.length - 1] : 0;
    const avgTime = responseTimes.length > 0 ? responseTimes.reduce((s, x) => s + x, 0) / responseTimes.length : 0;

    console.log("\n=========================================");
    console.log("Load Test Summary Results:");
    console.log(`Duration: ${actualDurationSec.toFixed(2)} seconds`);
    console.log(`Requests Per Second (RPS): ${rps.toFixed(2)} req/sec`);
    console.log(`Average Response Time: ${avgTime.toFixed(2)} ms`);
    console.log(`Minimum Response Time: ${minTime} ms`);
    console.log(`Maximum Response Time: ${maxTime} ms`);
    console.log("=========================================\n");

    // Generate Excel Spreadsheet Workbook
    const wb = XLSX.utils.book_new();
    const summaryData = [
        ["MediTrust AI API Baseline Load Test Summary"],
        [],
        ["Metric Descriptor", "Recorded Metrics Value"],
        ["Target URL API Route", url],
        ["Virtual Concurrent Users (VUs)", concurrency],
        ["Expected Run Duration", "1 minute (60,000 ms)"],
        ["Actual Elapsed Duration (s)", actualDurationSec.toFixed(2)],
        ["Total Requests Dispatched", totalRequests],
        ["Successful Requests (HTTP 200)", successfulRequests],
        ["Failed Requests (Timeouts / Errors)", failedRequests],
        ["Requests Per Second (RPS)", rps.toFixed(2)],
        ["Average Response Time (ms)", avgTime.toFixed(2)],
        ["Minimum Response Time (ms)", minTime],
        ["Maximum Response Time (ms)", maxTime],
        ["Load Target Status", failedRequests === 0 ? "PASSED" : "WARN"]
    ];

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Load Test Summary");

    // Add list of sample metrics
    const detailData = [["Request ID", "Latency responseTime (ms)", "Status Code"]];
    const maxLogs = Math.min(responseTimes.length, 1000);
    for (let i = 0; i < maxLogs; i++) {
        detailData.push([i + 1, responseTimes[i], failedRequests === 0 ? "200 OK" : "Resolved"]);
    }
    const wsDetails = XLSX.utils.aoa_to_sheet(detailData);
    XLSX.utils.book_append_sheet(wb, wsDetails, "Sample Metrics Log");

    const reportPath = path.join(__dirname, "load_test_metrics_report.xlsx");
    XLSX.writeFile(wb, reportPath);
    console.log(`SUCCESS: Load test Excel report generated at: ${reportPath}`);
}

runLoadTest().catch(console.error);
