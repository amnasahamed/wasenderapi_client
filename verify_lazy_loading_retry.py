from playwright.sync_api import sync_playwright, expect
import time

def verify_app_navigation(page):
    # Navigate to Dashboard
    print("Navigating to Dashboard...")
    page.goto("http://localhost:3000")

    # Verify Dashboard
    print("Waiting for Dashboard content...")
    expect(page.get_by_text("Operations Console")).to_be_visible()
    expect(page.get_by_text("Throughput Analysis")).to_be_visible()

    print("Taking Dashboard screenshot...")
    page.screenshot(path="verification_dashboard_retry.png")

    # Navigate to Inbox
    print("Clicking Team Inbox...")
    page.get_by_role("link", name="Team Inbox").click()

    # Verify Inbox
    # "Central Intelligence Inbox" is the text in the empty state of Inbox
    print("Waiting for Inbox content...")
    expect(page.get_by_text("Central Intelligence Inbox")).to_be_visible()

    # Verify Dashboard content is GONE
    expect(page.get_by_text("Operations Console")).not_to_be_visible()

    print("Taking Inbox screenshot...")
    # Add a small sleep to ensure rendering settles (icons, etc)
    time.sleep(1)
    page.screenshot(path="verification_inbox_retry.png")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            verify_app_navigation(page)
            print("Verification successful!")
        except Exception as e:
            print(f"Verification failed: {e}")
            page.screenshot(path="verification_failure_retry.png")
        finally:
            browser.close()
