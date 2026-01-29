from playwright.sync_api import sync_playwright, expect
import time

def verify_app_navigation(page):
    page.on("console", lambda msg: print(f"CONSOLE: {msg.text}"))
    page.on("pageerror", lambda exc: print(f"PAGE ERROR: {exc}"))

    # Navigate to Dashboard
    print("Navigating to Dashboard...")
    page.goto("http://localhost:3000")

    # Verify Dashboard
    print("Waiting for Dashboard content...")
    expect(page.get_by_text("Operations Console")).to_be_visible()

    # Navigate to Inbox
    print("Clicking Team Inbox...")
    page.get_by_role("link", name="Team Inbox").click()

    # Verify Inbox
    print("Waiting for Inbox content...")
    expect(page.get_by_text("Central Intelligence Inbox")).to_be_visible()

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            verify_app_navigation(page)
            print("Verification successful!")
        except Exception as e:
            print(f"Verification failed: {e}")
        finally:
            browser.close()
