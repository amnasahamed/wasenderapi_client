from playwright.sync_api import sync_playwright, expect

def verify_app_navigation(page):
    # Navigate to Dashboard (default)
    page.goto("http://localhost:3000")

    # Wait for Dashboard to load (it might show loading first)
    expect(page.get_by_text("Operations Console")).to_be_visible(timeout=10000)

    # Take screenshot of Dashboard
    page.screenshot(path="verification_dashboard.png")

    # Navigate to Inbox
    page.get_by_role("link", name="Team Inbox").click()

    # Wait for Inbox to load
    expect(page.get_by_text("Inbox")).to_be_visible(timeout=10000)

    # Take screenshot of Inbox
    page.screenshot(path="verification_inbox.png")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            verify_app_navigation(page)
            print("Verification successful!")
        except Exception as e:
            print(f"Verification failed: {e}")
            page.screenshot(path="verification_failure.png")
        finally:
            browser.close()
