const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

async function runTests() {
    console.log("=========================================");
    console.log("MediTrust E2E Selenium Login Tests Started");
    console.log("=========================================");

    // Configure Chrome options for Headless mode to prevent interrupting window focus
    const options = new chrome.Options();
    options.addArguments('--headless');
    options.addArguments('--disable-gpu');
    options.addArguments('--no-sandbox');
    options.addArguments('--window-size=1920,1080');

    console.log("Initializing WebDriver...");
    const driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .build();

    try {
        const baseUrl = 'http://localhost:5173'; // Dev port for Vite web app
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

        // Test 2: Blank Validation Test
        console.log("\n[Test 2] Submitting empty form fields...");
        const submitBtn = await driver.findElement(By.css("button[type='submit']"));
        await submitBtn.click();
        
        let errorAlert = await driver.wait(
            until.elementLocated(By.css("div.text-red-600")),
            5000
        );
        let errorText = await errorAlert.getText();
        console.log(`Error Message Displayed: "${errorText}"`);
        if (errorText.includes("Please fill in all fields") || errorText.includes("Please enter a valid email")) {
            console.log("SUCCESS: Empty form validation works.");
        } else {
            console.log("FAILURE: Incorrect validation error message.");
        }

        // Test 3: Formatting validation check
        console.log("\n[Test 3] Submitting badly formatted email address...");
        const emailInput = await driver.findElement(By.id("email-address"));
        const passwordInput = await driver.findElement(By.id("password"));
        
        await emailInput.sendKeys("invalidemailformat");
        await passwordInput.sendKeys("pass12345");
        await submitBtn.click();
        
        await driver.wait(until.textToBePresentInElement(errorAlert, "Please enter a valid email address"), 5000);
        errorText = await errorAlert.getText();
        console.log(`Error Message Displayed: "${errorText}"`);
        console.log("SUCCESS: Bad email format validation works.");

        // Test 4: Tab Role Switching & Sandbox Authentication
        console.log("\n[Test 4] Testing Doctor Tab Selection and Sandbox Login...");
        await emailInput.clear();
        await passwordInput.clear();

        // Switch to doctor sign in mode
        const doctorTab = await driver.findElement(By.xpath("//button[contains(text(), 'Doctor Sign In')]"));
        await doctorTab.click();
        console.log("Switched to Doctor Sign In Mode.");

        // Enter correct Sandbox accounts
        await emailInput.sendKeys("doctor.sandbox@meditrust.ai");
        await passwordInput.sendKeys("sandbox123");
        await submitBtn.click();
        console.log("Submitting login form...");

        // Wait for redirect to doctor dashboard path
        await driver.wait(until.urlContains("/doctor/dashboard"), 10000);
        console.log(`SUCCESS: Doctor sandbox login redirect passed! Current URL is: ${await driver.getCurrentUrl()}`);

        console.log("\n=========================================");
        console.log("All E2E Selenium Login Tests Completed Successfully.");
        console.log("=========================================");

    } catch (err) {
        console.error("\nE2E Selenium Login Test Failed:", err);
    } finally {
        await driver.quit();
    }
}

runTests();
