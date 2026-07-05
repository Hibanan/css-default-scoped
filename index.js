import { eventSource, event_types, characters, this_chid } from '../../../../script.js';
import { accountStorage } from '../../../util/AccountStorage.js';

/**
 * Pre-sets the StylesPreference for a character if no preference exists.
 * Uses the same key as chats.js's StylesPreference class: AllowGlobalStyles-${avatarId}
 * @param {number|string} chid Character ID
 */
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

/**
 * Handler: runs BEFORE checkForCreatorNotesStyles on CHAT_CHANGED
 * to pre-set the preference before the popup triggers.
 */
function onChatChanged() {
    ensureStylesPreference(this_chid);
}

/**
 * Handler: when a character editor opens, ensure preference for that character.
 */
function onCharacterEditorOpened(chid) {
    ensureStylesPreference(chid);
}

/**
 * Extension entry point.
 */
export async function init() {
    // Use makeFirst to pre-set the StylesPreference BEFORE chats.js
    // checkForCreatorNotesStyles runs on CHAT_CHANGED
    eventSource.makeFirst(event_types.CHAT_CHANGED, onChatChanged);

    // Also handle character editor open (when user clicks a character)
    eventSource.on(event_types.CHARACTER_EDITOR_OPENED, onCharacterEditorOpened);

    console.debug('[CSS Default Scoped] Extension initialized');
}
