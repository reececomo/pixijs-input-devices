import type { KeyboardDevice as KeyboardDeviceType } from "../keyboard/KeyboardDevice";

const originalNavigator = window.navigator;

async function loadKeyboardWithUserAgent(userAgent: string): Promise<typeof KeyboardDeviceType>
{
    Object.defineProperty(window, "navigator", {
        writable: true,
        value: { ...originalNavigator, userAgent },
    });

    let keyboard!: typeof KeyboardDeviceType;
    await jest.isolateModulesAsync(async () =>
    {
        keyboard = (await import("../keyboard/KeyboardDevice")).KeyboardDevice;
    });

    return keyboard;
}

describe("KeyboardDevice key labels", () =>
{
    afterEach(() =>
    {
        Object.defineProperty(window, "navigator", {
            writable: true,
            value: originalNavigator,
        });
    });

    it.each([
        [ "macOS", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15" ],
        [ "iPhone", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" ],
        [ "iPad", "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" ],
        [ "iPod", "Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1" ],
    ])("labels Backspace as Delete on %s", async (_, userAgent) =>
    {
        const keyboard = await loadKeyboardWithUserAgent(userAgent);

        expect(keyboard.getKeyLabel("Backspace")).toBe("Delete");
        expect(keyboard.getKeyLabel("Backspace", "AZERTY")).toBe("Delete");
    });

    it.each([
        [ "Windows", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" ],
        [ "Linux", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" ],
        [ "Android", "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36" ],
    ])("labels Backspace as Backspace on %s", async (_, userAgent) =>
    {
        const keyboard = await loadKeyboardWithUserAgent(userAgent);

        expect(keyboard.getKeyLabel("Backspace")).toBe("Backspace");
    });
});
