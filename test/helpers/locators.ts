// Android (UiAutomator2) selector helpers shared by the page objects. They escape interpolated
// values via xpathLiteral(), so page objects should use these instead of hand-written XPath.

// Escapes values for XPath 1.0 string literals containing single or double quotes.
export function xpathLiteral(value: string): string {
    if (!value.includes('"')) {
        return `"${value}"`;
    }
    if (!value.includes("'")) {
        return `'${value}'`;
    }
    const parts = value.split('"').map((part) => `"${part}"`);
    return `concat(${parts.join(", '\"', ")})`;
}

// XPath string builders. The element helpers below wrap these; use them directly only to
// build unions with anyOf(), since an element's selector cannot be read synchronously.
export function containsAny(texts: string[], attribute: '@text' | '@content-desc' = '@text') {
    if (texts.length === 0) {
        throw new Error('containsAny requires at least one text');
    }
    return texts.map((text) => `contains(${attribute}, ${xpathLiteral(text)})`).join(' or ');
}

export function textViewXPath(predicate: string) {
    return `//android.widget.TextView[${predicate}]`;
}

export function buttonXPath(predicate: string) {
    return `//android.widget.Button[${predicate}]`;
}

export const invalidFieldXPath = '//android.widget.EditText[@content-invalid="true"]';

export function anyOf(...xpaths: string[]) {
    return $(xpaths.join(' | '));
}

export function headingWithText(text: string) {
    return $(textViewXPath(`@text=${xpathLiteral(text)} and @heading="true"`));
}

export function headingContainingAnyOf(texts: string[]) {
    const conditions = containsAny(texts);
    return $(
        textViewXPath(`${texts.length > 1 ? `(${conditions})` : conditions} and @heading="true"`),
    );
}

export function headingContaining(text: string) {
    return headingContainingAnyOf([text]);
}

// For headings whose copy varies by state, e.g. saved ports vs. no saved ports.
export function headingWithAnyText(texts: string[]) {
    const conditions = texts.map((text) => `@text=${xpathLiteral(text)}`).join(' or ');
    return $(textViewXPath(`@heading="true" and (${conditions})`));
}

export function textViewWithText(text: string) {
    return $(textViewXPath(`@text=${xpathLiteral(text)}`));
}

export function textViewStartingWith(text: string) {
    return $(textViewXPath(`starts-with(@text, ${xpathLiteral(text)})`));
}

export function clickableWithText(text: string) {
    return $(
        `//android.view.View[@clickable="true"][.//android.widget.TextView[@text=${xpathLiteral(text)}]]`,
    );
}

export function checkableWithText(text: string) {
    return $(
        `//android.view.View[@checkable="true"][.//android.widget.TextView[@text=${xpathLiteral(text)}]]`,
    );
}

export function buttonWithText(text: string) {
    return $(buttonXPath(`@text=${xpathLiteral(text)}`));
}

export function buttonWithContentDesc(contentDesc: string) {
    return $(buttonXPath(`@content-desc=${xpathLiteral(contentDesc)}`));
}

export function buttonWithContentDescContaining(text: string) {
    return $(buttonXPath(containsAny([text], '@content-desc')));
}

export function textContainingAnyOf(texts: string[]) {
    return $(textViewXPath(containsAny(texts)));
}

export function textsContainingAnyOf(texts: string[]) {
    return $$(textViewXPath(containsAny(texts)));
}
