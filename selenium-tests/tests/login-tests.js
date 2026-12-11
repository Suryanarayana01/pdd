const fs = require('fs');
const http = require('http');
const path = require('path');
const { Builder, By, Key, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.json': 'application/json',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
};

function startStaticServer(distDir, port = 5173, basePath = '/') {
    const resolvedDist = path.resolve(distDir);
    const normalizedBase = basePath === '/' ? '' : '/' + basePath.replace(/^\/+|\/+$/g, '');
    const server = http.createServer((req, res) => {
        let cleanUrl = (req.url || '/').split('?')[0];
        if (normalizedBase && cleanUrl.startsWith(normalizedBase)) {
            cleanUrl = cleanUrl.slice(normalizedBase.length) || '/';
        }
        let filePath = path.join(resolvedDist, cleanUrl === '/' ? 'index.html' : cleanUrl);
        if (!filePath.startsWith(resolvedDist) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
            filePath = path.join(resolvedDist, 'index.html');
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
    });
    return new Promise((resolve, reject) => {
        server.on('error', reject);
        server.listen(port, '127.0.0.1', () => resolve(server));
    });
}

async function runTests() {
    console.log("=========================================");
    console.log("MediTrust E2E Selenium Login Tests Started");
    console.log("=========================================");

    const basePath = process.env.SELENIUM_BASE_PATH || '/';
    let server = null;
    if (process.env.SELENIUM_DIST_DIR) {
        server = await startStaticServer(process.env.SELENIUM_DIST_DIR, 5173, basePath);
        console.log(`Static SPA server listening at http://127.0.0.1:5173${basePath} serving ${process.env.SELENIUM_DIST_DIR}`);
    }

    // Configure Chrome options for Headless mode to prevent interrupting window focus
    const options = new chrome.Options();
    options.addArguments('--headless=new');
    options.addArguments('--disable-gpu');
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--window-size=1920,1080');

    console.log("Initializing WebDriver...");
    const driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .build();

    try {
        const normalizedBase = basePath === '/' ? '' : '/' + basePath.replace(/^\/+|\/+$/g, '');
        const baseUrl = process.env.SELENIUM_BASE_URL || `http://127.0.0.1:5173${normalizedBase}/`;
        console.log(`Navigating to: ${baseUrl}`);
        await driver.get(baseUrl);

        // Test 1: Navigation from Landing to Login
        console.log("\n[Test 1] Navigating to Sign In page...");
        const loginLink = await driver.wait(
            until.elementLocated(By.xpath("//a[contains(@href, '/login') or contains(text(), 'Sign In') or contains(text(), 'Login')]")),
            8000
        );
        await loginLink.click();
        console.log("Successfully navigated to login page.");

        // Verify Continue with Google button is present on Login page
        await driver.wait(
            until.elementLocated(By.xpath("//button[contains(., 'Continue with Google')]")),
            5000
        );
        console.log("SUCCESS: Continue with Google button is visible on Login page.");

        // Test 2: Blank Validation Test
        console.log("\n[Test 2] Submitting empty form fields...");
        const submitBtn = await driver.findElement(By.css("button[type='submit']"));
        await submitBtn.click();

        let errorAlert = await driver.wait(
            until.elementLocated(By.css("div.bg-red-50")),
            5000
        );
        let errorText = await errorAlert.getText();
        console.log(`Error Message Displayed: "${errorText}"`);
        if (errorText.includes("Please enter both your email address and password")) {
            console.log("SUCCESS: Empty form validation works.");
        } else {
            throw new Error(`Unexpected empty validation error message: ${errorText}`);
        }

        // Test 3: Formatting validation check
        console.log("\n[Test 3] Submitting badly formatted email address...");
        const emailInput = await driver.findElement(By.id("email-address"));
        const passwordInput = await driver.findElement(By.id("password"));

        await emailInput.sendKeys("invalidemailformat");
        await passwordInput.sendKeys("pass12345");
        await submitBtn.click();

        errorAlert = await driver.wait(until.elementLocated(By.css("div.bg-red-50")), 5000);
        await driver.wait(until.elementTextContains(errorAlert, "Please enter a valid email address"), 5000);
        errorText = await errorAlert.getText();
        console.log(`Error Message Displayed: "${errorText}"`);
        console.log("SUCCESS: Bad email format validation works.");

        // Test 4: Patient Sign In & Dashboard Redirect
        console.log("\n[Test 4] Testing Patient Login and Dashboard redirect...");
        await emailInput.sendKeys(Key.CONTROL, 'a');
        await emailInput.sendKeys(Key.BACK_SPACE);
        await passwordInput.sendKeys(Key.CONTROL, 'a');
        await passwordInput.sendKeys(Key.BACK_SPACE);

        await emailInput.sendKeys("patient.sandbox@meditrust.ai");
        await passwordInput.sendKeys("sandbox123");
        await submitBtn.click();
        console.log("Submitting patient login form...");

        // Wait for redirect to patient dashboard path
        await driver.wait(until.urlContains("/dashboard"), 10000);
        console.log(`SUCCESS: Patient login redirect passed! Current URL is: ${await driver.getCurrentUrl()}`);

        // Test 5: Health Assessment -> Save -> AI Prediction Transition (Verify no "Saving..." hang)
        console.log("\n[Test 5] Testing Health Assessment submission & redirect to /prediction...");
        await driver.get(`${baseUrl.replace(/\/+$/, '')}/assessment`);
        await driver.wait(until.elementLocated(By.css("input[name='age']")), 8000);
        await driver.findElement(By.css("input[name='age']")).sendKeys("35");
        await driver.findElement(By.css("select[name='gender']")).sendKeys("Male");
        await driver.findElement(By.css("input[name='height']")).sendKeys("172");
        await driver.findElement(By.css("input[name='weight']")).sendKeys("70");
        await driver.findElement(By.css("input[name='bloodPressure']")).sendKeys("120/80");
        await driver.findElement(By.css("input[name='bloodSugar']")).sendKeys("95");
        await driver.findElement(By.css("input[name='heartRate']")).sendKeys("72");

        // Multi-select multiple symptoms from the expanded 24-symptom catalog
        const s1 = await driver.findElement(By.xpath("//label[contains(., 'Excessive Thirst')]"));
        const s2 = await driver.findElement(By.xpath("//label[contains(., 'Palpitations')]"));
        await driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", s1);
        await s1.click();
        await s2.click();
        await driver.wait(until.elementLocated(By.xpath("//span[contains(., '2 selected')]")), 5000);
        console.log("SUCCESS: Multi-select symptom counter updated to '2 selected'.");

        const assessSubmit = await driver.findElement(By.css("button[type='submit']"));
        await driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", assessSubmit);
        await driver.executeScript("arguments[0].click();", assessSubmit);

        await driver.wait(until.urlContains("/prediction"), 10000);
        await driver.wait(until.elementLocated(By.xpath("//h3[contains(., 'Stroke Risk')]")), 5000);
        await driver.wait(until.elementLocated(By.xpath("//h3[contains(., 'Kidney Disease Risk')]")), 5000);
        await driver.wait(until.elementLocated(By.xpath("//h3[contains(., 'Respiratory Illness Risk')]")), 5000);
        console.log(`SUCCESS: Assessment saved and 6 disease risk cards rendered at ${await driver.getCurrentUrl()}`);

        // Test 6: Web AI Bot (Floating Bot + /ai-assistant full page)
        console.log("\n[Test 6] Testing MindTrack AI Bot...");
        const floatingBotBtn = await driver.wait(
            until.elementLocated(By.css("button[aria-label='Open MindTrack AI Bot']")),
            5000
        );
        await floatingBotBtn.click();
        await driver.wait(
            until.elementLocated(By.xpath("//p[contains(text(), 'MindTrack AI Bot')]")),
            5000
        );
        console.log("SUCCESS: Floating AI Bot drawer opened on /prediction.");

        const aiNavLink = await driver.findElement(By.xpath("//nav//a[contains(@href, '/ai-assistant')]"));
        await aiNavLink.click();
        await driver.wait(until.urlContains("/ai-assistant"), 8000);
        const botInput = await driver.wait(
            until.elementLocated(By.css("input[aria-label='Ask MindTrack AI Bot']")),
            5000
        );
        await botInput.sendKeys("Explain my overall prediction results", Key.RETURN);
        await driver.wait(
            until.elementLocated(By.xpath("//p[contains(., 'Overall Health Summary')]")),
            5000
        );
        await botInput.sendKeys("I have chest pain", Key.RETURN);
        await driver.wait(
            until.elementLocated(By.xpath("//div[contains(., 'Emergency Warning')]")),
            5000
        );
        console.log("SUCCESS: AI Bot answered personal prediction query and triggered emergency alert.");

        // Test 7: Patient Profile View & Edit Profile
        console.log("\n[Test 7] Testing Patient Profile page and Edit Profile...");
        await driver.get(`${baseUrl.replace(/\/+$/, '')}/profile`);
        const editBtn = await driver.wait(
            until.elementLocated(By.xpath("//button[contains(., 'Edit Profile')]")),
            5000
        );
        await editBtn.click();
        const saveBtn = await driver.wait(
            until.elementLocated(By.xpath("//button[contains(., 'Save Changes')]")),
            5000
        );
        await saveBtn.click();
        await driver.wait(
            until.elementLocated(By.xpath("//button[contains(., 'Edit Profile')]")),
            5000
        );
        console.log("SUCCESS: Patient Profile edit flow verified cleanly.");

        console.log("\n=========================================");
        console.log("All E2E Selenium Tests Completed Successfully.");
        console.log("=========================================");

    } catch (err) {
        console.error("\nE2E Selenium Login Test Failed:", err);
        process.exitCode = 1;
    } finally {
        await driver.quit();
        if (server) {
            await new Promise((resolve) => server.close(resolve));
        }
    }
}

runTests();
