"""Optional Chromium integration checks using only Flask's test client."""

import os

import pytest

from .test_house_theme import make_app

sync_playwright = pytest.importorskip("playwright.sync_api").sync_playwright


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as playwright:
        instance = playwright.chromium.launch(
            executable_path=os.getenv("HOUSE_TEST_CHROMIUM")
        )
        yield instance
        instance.close()


@pytest.fixture
def page(browser):
    context = browser.new_context(color_scheme="dark")
    yield context.new_page()
    context.close()


def visit(page, legacy=False, **settings):
    client = make_app(
        HOUSE_THEME_DATE="2026-10-31", BIRTHDAYS="10-31:Example", **settings
    ).test_client()

    def serve(route):
        response = client.get(route.request.url.removeprefix("https://example.test"))
        body = response.data
        if legacy and response.mimetype == "text/html":
            body = body.replace(
                b"<body>", b"<body><button data-house-particles-toggle>Toggle</button>"
            )
        route.fulfill(
            status=response.status_code, body=body, content_type=response.content_type
        )
        response.close()

    page.route("**/*", serve)
    page.goto("https://example.test/")
    page.set_default_timeout(1500)
    page.locator("summary").press("Enter")


def test_keyboard_palette_and_birthday(page):
    visit(page)
    root = page.locator("html")
    assert root.get_attribute("data-scheme") == "dark"
    page.keyboard.press("Tab")
    page.keyboard.press("ArrowDown")
    assert root.get_attribute("data-scheme") == "light"
    page.get_by_label("Palette").select_option("winter")
    assert (
        page.evaluate(
            "getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()"
        )
        == "#3a7ca5"
    )
    assert "Happy Birthday, Example!" in page.locator(".theme-banner").inner_text()
    page.reload()
    assert root.get_attribute("data-house-theme") == "winter"
    page.locator("summary").press("Space")
    page.get_by_label("Palette").select_option("auto")
    assert root.get_attribute("data-house-theme") == "halloween_night"


def assert_quiet(page):
    page.mouse.click(400, 300)
    assert page.locator(".particle-overlay, .particle-burst").count() == 0
    assert page.evaluate("document.getAnimations().length") == 0


def test_motion_modes_and_live_reduction(page):
    visit(page)
    assert page.locator(".particle-overlay").count() == 1
    page.mouse.click(400, 300)
    assert page.locator(".particle-burst").count() > 0
    effects = page.get_by_label("Effects")
    effects.select_option("minimal")
    assert_quiet(page)
    effects.select_option("subtle")
    assert page.locator(".particle-overlay").count() == 0
    page.mouse.click(400, 300)
    assert page.locator(".particle-burst").count() == 1
    page.emulate_media(reduced_motion="reduce")
    page.locator(".particle-burst").wait_for(state="detached")
    assert_quiet(page)
    page.emulate_media(reduced_motion="no-preference")
    effects.select_option("full")
    page.locator(".particle-overlay").wait_for()


@pytest.mark.parametrize("reason", ["app", "device", "legacy", "blocked"])
def test_opt_out(page, reason):
    if reason == "device":
        page.emulate_media(reduced_motion="reduce")
    elif reason == "legacy":
        page.add_init_script("localStorage.setItem('house-theme-particles', 'off')")
    elif reason == "blocked":
        page.add_init_script("""Object.defineProperty(window, 'localStorage', {
            get() { throw new Error('blocked') }
        })""")
    visit(page, HOUSE_THEME_PARTICLES="off" if reason == "app" else "on")
    if reason == "blocked":
        page.get_by_label("Effects").select_option("minimal")
    page.get_by_label("Palette").select_option("spring")
    assert_quiet(page)


def test_legacy_toggle_and_system_changes(page):
    visit(page, legacy=True)
    page.emulate_media(color_scheme="light")
    page.wait_for_selector("html[data-scheme=light]")
    page.get_by_label("Mode").select_option("dark")
    page.emulate_media(color_scheme="light")
    assert page.locator("html").get_attribute("data-scheme") == "dark"
    page.locator("[data-house-particles-toggle]").press("Space")
    assert_quiet(page)
    page.reload()
    assert_quiet(page)
    page.locator("[data-house-particles-toggle]").press("Enter")
    assert page.locator(".particle-overlay").count() == 1
