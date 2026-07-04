import { extension_settings } from '../../../extensions.js';
import { eventSource, event_types, saveSettingsDebounced, characters, this_chid } from '../../../../script.js';
import { accountStorage } from '../../../util/AccountStorage.js';

const SETTINGS_KEY = 'css_default_scoped';

/**
 * Returns the current extension setting.
 * @returns {boolean} True if default should be "scoped to creator's notes"
 */
function isDefaultScoped() {
    return !!extension_settings[SETTINGS_KEY];
}

/**
 * Sets the default scoped setting and persists.
 * @param {boolean} value
 */
function setDefaultScoped(value) {
    extension_settings[SETTINGS_KEY] = value;
    saveSettingsDebounced();
}

/**
 * Pre-sets the StylesPreference for a character if no preference exists
 * and the extension default is "scoped". Uses the same key as chats.js's
 * StylesPreference class: AllowGlobalStyles-${avatarId}
 * @param {number|string} chid Character ID
 */
function ensureStylesPreference(chid) {
    if (!isDefaultScoped()) return;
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
 * Injects settings toggle into the User Settings panel.
 */
function injectSettingsPanel() {
    const settingsColumn = document.getElementById('extensions_settings2');
    if (!settingsColumn) {
        console.debug('[CSS Default Scoped] Extensions settings column not found, retrying...');
        setTimeout(injectSettingsPanel, 100);
        return;
    }

    // Avoid duplicate injection
    if (document.getElementById('css_default_scoped_container')) return;


    const container = document.createElement('div');
    container.id = 'css_default_scoped_container';
    container.className = 'extension_container';

    // Build inline-drawer structure matching ST convention
    const drawer = document.createElement('div');
    drawer.className = 'inline-drawer';

    const drawerToggle = document.createElement('div');
    drawerToggle.className = 'inline-drawer-toggle inline-drawer-header';

    const drawerTitle = document.createElement('b');
    drawerTitle.textContent = 'Default CSS Behavior';

    const drawerIcon = document.createElement('div');
    drawerIcon.className = 'inline-drawer-icon fa-solid fa-circle-chevron-down down';

    drawerToggle.appendChild(drawerTitle);
    drawerToggle.appendChild(drawerIcon);

    const drawerContent = document.createElement('div');
    drawerContent.className = 'inline-drawer-content';

    const toggle = document.createElement('label');
    toggle.className = 'checkbox_label';
    toggle.title = 'When enabled, character CSS defaults to Creator\'s Notes only (no popup). Disable to restore the per-character prompt.';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = 'css_default_scoped_toggle';
    checkbox.checked = isDefaultScoped();
    checkbox.addEventListener('change', () => {
        setDefaultScoped(checkbox.checked);
    });

    const toggleText = document.createElement('span');
    toggleText.textContent = 'Default character CSS to Creator\'s Notes only';

    toggle.appendChild(checkbox);
    toggle.appendChild(toggleText);
    drawerContent.appendChild(toggle);

    drawer.appendChild(drawerToggle);
    drawer.appendChild(drawerContent);
    container.appendChild(drawer);
    settingsColumn.appendChild(container);

    console.debug('[CSS Default Scoped] Settings panel injected');
}

/**
 * Extension entry point.
 */
export async function init() {
    // Initialize default setting if not present
    if (extension_settings[SETTINGS_KEY] === undefined) {
        extension_settings[SETTINGS_KEY] = false;
    }

    // Use makeFirst to pre-set the StylesPreference BEFORE chats.js
    // checkForCreatorNotesStyles runs on CHAT_CHANGED
    eventSource.makeFirst(event_types.CHAT_CHANGED, onChatChanged);

    // Also handle character editor open (when user clicks a character)
    eventSource.on(event_types.CHARACTER_EDITOR_OPENED, onCharacterEditorOpened);

    // Inject the settings panel
    injectSettingsPanel();

    console.debug('[CSS Default Scoped] Extension initialized');
}
