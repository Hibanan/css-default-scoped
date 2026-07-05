/**
 * Pre-sets character CSS to "Scoped (Creator's Notes only)" before
 * SillyTavern's popup fires. No settings — just install and enable.
 *
 * Uses SillyTavern.getContext() for all imports to share the same
 * accountStorage instance as the webpack-bundled core code.
 */
export async function init() {
    const { accountStorage, characters, characterId, eventSource, eventTypes } = SillyTavern.getContext();

    function ensureStylesPreference(chid) {
        if (chid === undefined || chid === null) return;

        const avatarId = characters[chid]?.avatar;
        if (!avatarId) return;

        const key = `AllowGlobalStyles-${avatarId}`;
        if (accountStorage.getItem(key) === null) {
            accountStorage.setItem(key, 'false');
            console.debug(`[CSS Default Scoped] Pre-set scoped default for "${characters[chid]?.name}"`);
        }
    }

    function onChatChanged() {
        ensureStylesPreference(characterId);
    }

    function onCharacterEditorOpened(chid) {
        ensureStylesPreference(chid);
    }

    eventSource.makeFirst(eventTypes.CHAT_CHANGED, onChatChanged);
    eventSource.on(eventTypes.CHARACTER_EDITOR_OPENED, onCharacterEditorOpened);

    console.debug('[CSS Default Scoped] Extension initialized');
}
