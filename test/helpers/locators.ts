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

export const TEXT_VIEW = 'android.widget.TextView';

export function textViewXPath(predicate: string) {
    return `//${TEXT_VIEW}[${predicate}]`;
}

export function buttonXPath(predicate: string) {
    return `//android.widget.Button[${predicate}]`;
}

export function editTextXPath(predicate?: string) {
    return predicate ? `//android.widget.EditText[${predicate}]` : '//android.widget.EditText';
}

export const invalidFieldXPath = editTextXPath('@content-invalid="true"');

// 'normalized' trims and collapses whitespace before an exact comparison.
export type TextMatch = 'exact' | 'prefix' | 'partial' | 'normalized';

function textMatches(text: string, match: TextMatch, attribute = '@text') {
    const literal = xpathLiteral(text);
    switch (match) {
        case 'prefix':
            return `starts-with(${attribute}, ${literal})`;
        case 'partial':
            return `contains(${attribute}, ${literal})`;
        case 'normalized':
            return `normalize-space(${attribute})=${literal}`;
        default:
            return `${attribute}=${literal}`;
    }
}

export function textViewWithTextXPath(text: string, match: TextMatch = 'exact') {
    return textViewXPath(textMatches(text, match));
}

// A View in the given state (e.g. @clickable="true") wrapping a TextView with matching text.
export function viewWithTextXPath(state: string, text: string, match: TextMatch = 'exact') {
    return `//android.view.View[${state}][.${textViewWithTextXPath(text, match)}]`;
}

export function clickableXPath(text: string) {
    return viewWithTextXPath('@clickable="true"', text);
}

// Compose text fields expose their label as a child View's content-desc.
function editTextLabelledXPath(labelPredicate: string) {
    return editTextXPath(`.//android.view.View[${labelPredicate}]`);
}

export function anyOf(...xpaths: string[]) {
    return $(xpaths.join(' | '));
}

export function headingWithText(text: string, match: TextMatch = 'exact') {
    return $(textViewXPath(`${textMatches(text, match)} and @heading="true"`));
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
    return $(textViewWithTextXPath(text));
}

export function textViewStartingWith(text: string) {
    return $(textViewWithTextXPath(text, 'prefix'));
}

export function clickableWithText(text: string) {
    return $(clickableXPath(text));
}

export function checkableWithText(text: string, match: TextMatch = 'exact') {
    return $(viewWithTextXPath('@checkable="true"', text, match));
}

// Search results and list rows that render as either clickable or checkable depending on state.
export function selectableWithText(text: string, match: TextMatch = 'exact') {
    return $(viewWithTextXPath('@clickable="true" or @checkable="true"', text, match));
}

// First EditText on screen, optionally filtered, e.g. editText('@password="true"').
export function editText(predicate?: string) {
    return $(editTextXPath(predicate));
}

export function editTexts() {
    return $$(editTextXPath());
}

// 1-based position among all EditTexts on screen.
export function nthEditText(position: number) {
    return $(`(${editTextXPath()})[${position}]`);
}

export function editTextWithLabel(label: string, match: TextMatch = 'exact') {
    return $(editTextLabelledXPath(textMatches(label, match, '@content-desc')));
}

export function editTextWithLabelContainingAnyOf(texts: string[]) {
    return $(editTextLabelledXPath(containsAny(texts, '@content-desc')));
}

// Any element whose text or content-desc contains the given text.
export function textOrDescContaining(text: string) {
    return $(`//*[${containsAny([text])} or ${containsAny([text], '@content-desc')}]`);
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
