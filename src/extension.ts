import * as vscode from 'vscode';

interface HighlightRule {
    pattern: string;
    isRegex?: boolean;
    color?: string;
    backgroundColor?: string;
    bold?: boolean;
    italic?: boolean;
}

interface CompiledRule {
    regex: RegExp;
    decorationType: vscode.TextEditorDecorationType;
}

let compiledRules: CompiledRule[] = [];

export function activate(context: vscode.ExtensionContext) {
    // Build decorations from config
    compileRules();

    // Apply on active editor change
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor((editor) => {
            if (editor) {
                applyHighlights(editor);
            }
        })
    );

    // Apply on document content change
    context.subscriptions.push(
        vscode.workspace.onDidChangeTextDocument((event) => {
            const editor = vscode.window.activeTextEditor;
            if (editor && editor.document === event.document) {
                applyHighlights(editor);
            }
        })
    );

    // Recompile rules when configuration changes
    context.subscriptions.push(
        vscode.workspace.onDidChangeConfiguration((event) => {
            if (event.affectsConfiguration('textlogHighlight.rules')) {
                disposeRules();
                compileRules();
                // Re-apply to all visible editors
                for (const editor of vscode.window.visibleTextEditors) {
                    applyHighlights(editor);
                }
            }
        })
    );

    // Apply to all currently visible textlog editors
    for (const editor of vscode.window.visibleTextEditors) {
        applyHighlights(editor);
    }
}

function compileRules() {
    const config = vscode.workspace.getConfiguration('textlogHighlight');
    const rules: HighlightRule[] = config.get('rules', []);

    compiledRules = [];

    for (const rule of rules) {
        try {
            const regex = rule.isRegex
                ? new RegExp(rule.pattern, 'gi')
                : new RegExp(escapeRegex(rule.pattern), 'gi');

            const decorationOptions: vscode.DecorationRenderOptions = {};

            if (rule.color) {
                decorationOptions.color = rule.color;
            }
            if (rule.backgroundColor) {
                decorationOptions.backgroundColor = rule.backgroundColor;
            }
            if (rule.bold) {
                decorationOptions.fontWeight = 'bold';
            }
            if (rule.italic) {
                decorationOptions.fontStyle = 'italic';
            }

            // If no style specified, default to a yellow highlight
            if (!rule.color && !rule.backgroundColor && !rule.bold && !rule.italic) {
                decorationOptions.backgroundColor = '#ffff0040';
                decorationOptions.color = '#ffffff';
            }

            const decorationType = vscode.window.createTextEditorDecorationType(decorationOptions);

            compiledRules.push({ regex, decorationType });
        } catch (e) {
            vscode.window.showWarningMessage(
                `TextLog Highlight: Invalid pattern "${rule.pattern}": ${e}`
            );
        }
    }
}

function applyHighlights(editor: vscode.TextEditor) {
    if (editor.document.languageId !== 'textlog') {
        return;
    }

    const text = editor.document.getText();

    for (const rule of compiledRules) {
        const decorations: vscode.DecorationOptions[] = [];
        // Reset regex lastIndex since we reuse the regex object
        rule.regex.lastIndex = 0;

        let match: RegExpExecArray | null;
        while ((match = rule.regex.exec(text)) !== null) {
            // Guard against zero-length matches to prevent infinite loops
            if (match[0].length === 0) {
                rule.regex.lastIndex++;
                continue;
            }

            const startPos = editor.document.positionAt(match.index);
            const endPos = editor.document.positionAt(match.index + match[0].length);
            decorations.push({ range: new vscode.Range(startPos, endPos) });
        }

        editor.setDecorations(rule.decorationType, decorations);
    }
}

function disposeRules() {
    for (const rule of compiledRules) {
        rule.decorationType.dispose();
    }
    compiledRules = [];
}

function escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function deactivate() {
    disposeRules();
}
