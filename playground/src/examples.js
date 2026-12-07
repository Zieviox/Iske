// The playground's examples: PP screens written in Iske, with their data, and the default style sheet.

const DEF_LAY = `// A reusable piece. Its values come in as $name $on $help.
# Block $name $on $help
## $name x :: $on -- $help i@./block

# Quick edit
## @PROFILE.NAME T | Edit b_pill >> Edit profile
## @BLOCKS L -- m k
### Block @NAME @ON @HELP
## Add to your message L
### Text file @text_file "Puts a file's text in the box" -- i@./file
#### Put its text in the box T
### Several text files @text_files -- i@./files
### Attach files @attach_files -- i@./attach
### Settings b12 >

# Edit profile
## Name t :: @PROFILE.NAME
## Done @save_profile
## Cancel <

# Settings
## Theme L x -- c
### Light
### Dark
## Volume s :: @VOLUME
## Advanced L -- ec
### Show hidden blocks x
### Quiet mode x
## Back <
`;

const DEF_DAT = `{
  "PROFILE": { "NAME": "Story writing" },
  "VOLUME": 40,
  "BLOCKS": [
    { "NAME": "Master system prompt", "ON": true, "HELP": "Sets the AI's role" },
    { "NAME": "Story rules", "ON": true, "HELP": "Keeps the tone and tense steady" },
    { "NAME": "Your message", "ON": true, "HELP": "What you type in the box" }
  ]
}
`;

const SET_LAY = `// TRY 1: PP Settings in Iske, from the rewrite code (runtime-screen/sheets.js GROUPS,
// SECTION_EXTRAS, runtime-records/schemas.json, plugins @d2cd94c 2026-11-24).
// Draft only. Every "??" comment is something Iske can't say yet.

# Settings
## Plugins > -- i@./plugins n@UPDATES
### Profile blocks and the plugin library T
## Prompt Library > -- i@./prompt
### System prompts you keep and link T
## -
## Look > -- i@./look
### Theme, accent, quick actions T
## Sites > -- i@./sites
### Pages at once, waiting for replies T
## Chats and Storage > -- i@./storage
### Chat folder, move chats, storage check T
## Git > -- i@./retry
### History and backup T
## -
## Credentials > -- i@./char
### API keys, tokens, passwords T
## Import and Export > -- i@./impexp
### Profiles, prompts, name clashes T
## Local API > -- i@./api
### Address, token, folder T
## -
## Advanced > -- i@./adv
### Reset, safe mode, logs T
## Help > -- i@./help
### Shortcuts, quick start T

# Look
## Light or dark L x :: @LOOK.MODE -- c
### As the system
### Light
### Dark
## Accent L x :: @LOOK.ACCENT -- c
### Warm orange
### Blue
### Green
### Rose
### Violet
## Theme @THEMES L x :: @LOOK.THEME -- c
## UI scale s 60,200 :: @LOOK.SCALE
## Text size s 12,24 :: @LOOK.TEXT
## Quick actions under replies L x :: @LOOK.QUICK_ACTIONS -- c
### Newest reply only
### Every reply
### Collapsed
## Stay at the bottom while a reply comes in x :: @LOOK.STAY_AT_BOTTOM "Only if you were already there. Scrolled up, your place never moves."
## Enter sends x :: @LOOK.ENTER_SENDS "Shift+Enter makes a new line"
## Selections reach the keyboard in order x :: @LOOK.SELECTION_ORDERED "Text selected bottom to top is told to the keyboard start first. Turn off if your keyboard acts oddly with selections."
## Back <

# Sites
## Pages at once s 1,10 :: @SITES.PAGES -- st "How many chats can be answered at the same time. More than 5 uses a lot of memory and can look like a bot to the site."
## Give up after this long with no activity on the page s 0,60 :: @SITES.IDLE_MIN "In minutes. 0 = no limit."
## Give up after this long in total s 0,120 :: @SITES.TOTAL_MIN "In minutes. 0 = no limit."
## Back <

# Chats and Storage
## Chat folder t :: @STORAGE.CHATS_FOLDER
## Remove the old app's nested history folders @nested_remove
### Copies the old app made of its chats folder inside itself, hundreds of levels deep T
## Move all chats to another folder @chats_move
## Allow all files access @files_access
### Then restart the app T
## Storage Check >
## Back <

# Git
## Commit on every save x :: @GIT.COMMIT
## Author name t :: @GIT.NAME
## Author email t :: @GIT.EMAIL
## Remote t :: @GIT.REMOTE
## Push after every commit x :: @GIT.AUTO_PUSH
## -
## Push now b12 @git_push
## Pull @git_pull
## All commits >
## Back <

# Import and Export
## Importing a name you already have L x :: @IMPORT.CLASH -- c
### Ask each time
### Always keep both
### Always replace
## @PLUGIN_ROWS L
### @LABEL @run
## Back <

# Local API
## Address T
### @API.ADDRESS T
## API token @token_show
### @API.TOKEN T
## Make a new token @token_new
### Apps using the old one need the new one T
## Folder for chats made through the API t :: @API.FOLDER
## Back <

# Advanced
## Reset to first launch >> Reset
### Shows the welcome again. Chats, profiles and plugins stay. T
## @SAFE_MODE_LABEL @safe_mode
## Logs >
### Every notice and error, failed sends, site problems; the core's log and crash record T
## Stop background service b_danger @service_stop
## -
## Version T
### @APP.VERSION T
## Back <

# Help
## Show the ? button x :: @HELP.BUTTON
## Shortcuts @help
## Quick Start @quick_start
## Back <

# Reset
## Reset to first launch? T
## Reset b_danger @reset_first_launch
## Cancel <

// Their own screens, not written yet
# Plugins
## Not written yet T
## Back <
# Prompt Library
## Not written yet T
## Back <
# Credentials
## Not written yet T
## Back <
# Storage Check
## Not written yet T
## Back <
# All commits
## Not written yet T
## Back <
# Logs
## Not written yet T
## Back <
`;

const SET_DAT = `{
 "THEMES": [
  "Default",
  "Ember",
  "Paper"
 ],
 "LOOK": {
  "MODE": "As the system",
  "ACCENT": "Warm orange",
  "THEME": "Default",
  "SCALE": 100,
  "TEXT": 14,
  "QUICK_ACTIONS": "Newest reply only",
  "STAY_AT_BOTTOM": true,
  "ENTER_SENDS": false,
  "SELECTION_ORDERED": true
 },
 "SITES": {
  "PAGES": 5,
  "IDLE_MIN": 0,
  "TOTAL_MIN": 0
 },
 "STORAGE": {
  "CHATS_FOLDER": "/sdcard/PromptPipe/history"
 },
 "GIT": {
  "COMMIT": true,
  "NAME": "",
  "EMAIL": "",
  "REMOTE": "",
  "AUTO_PUSH": false
 },
 "IMPORT": {
  "CLASH": "Ask each time"
 },
 "API": {
  "ADDRESS": "http://127.0.0.1:7790/v1",
  "TOKEN": "••••  · Show or Copy",
  "FOLDER": ""
 },
 "APP": {
  "VERSION": "0.8.0"
 },
 "HELP": {
  "BUTTON": true
 },
 "UPDATES": 2,
 "SAFE_MODE_LABEL": "Restart in safe mode",
 "PLUGIN_ROWS": [
  {
   "LABEL": "Export profiles"
  },
  {
   "LABEL": "Import profiles"
  },
  {
   "LABEL": "Export system prompts"
  }
 ]
}`;

const PLG_LAY = `// TRY 1: PP Plugins screen in Iske, laid out like the wireframe, rows from the rewrite code (runtime-screen/sheets.js
// "plugins", plugins @d2cd94c 2026-11-24). Draft only.
// Every "??" comment is something Iske can't say yet.

# Block $name $on $sub
## $name x :: $on
### $sub T

# Plugins | ▷ @plugins_tour | ? @help | ✕ @close
## Tab L :: @PLUGINS.TAB -- ct

### Profile -- n@PROFILE_DOT
#### Editing the active profile · tap to change @PROFILES L :: @PROFILE.NAME -- cd
#### Sent top to bottom @PROFILE.BLOCKS L -- m
##### Block @NAME @ON @SUB

#### Add a row > Add a block
##### System prompts and message plugins T

### Library -- n@UPDATE_COUNT
#### Filter C :: @PLUGINS.FILTER -- c

##### All
##### AI sites
##### Message plugins
##### Themes
##### Tools

#### Update all b_prim @update_all -- hd@UPDATE_COUNT-0
##### @UPDATE_TEXT T

#### @INSTALLED L
##### @NAME > Plugin -- n@UPDATE
###### @SUB T

#### Get more @OFFERS L
##### @NAME @install -- i@./get
###### @SUB T

#### @FAILED L
##### @NAME b_danger
###### @ERROR T

#### Plugin Sources L
##### Official
###### Zieviox/promptpipe-plugins · signed with the key built into the app T

#### @SOURCES L
##### @URL x :: @ON @source_remove
###### @KEY · tap to remove T

#### Add repository @source_add
##### A friend's plugin repository, with a signed catalogue T

#### Install L
##### Install from a file @plugin_file_install -- i@./impexp
###### A plugin's .zip T

##### Install from a link or an AI's answer > Install -- i@./plus

#### Runtime plugins @RUNTIME L -- ec
##### @NAME > Plugin -- n@UPDATE
###### @SUB T

# Plugin
## Not written yet T
## Back <

# Plugin Guide
## Not written yet T
## Back <

# Add a block
## Not written yet T
## Back <

# Install
## Not written yet T
## Back <
`;

const PLG_DAT = `{
 "PLUGINS": {
  "TAB": "Profile",
  "FILTER": "All"
 },
 "UPDATE_COUNT": 3,
 "UPDATE_TEXT": "3 updates available",
 "PROFILE": {
  "NAME": "Story writing",
  "BLOCKS": [
   {
    "NAME": "System prompt: Story voice",
    "ON": true,
    "SUB": "Adds text · system prompt"
   },
   {
    "NAME": "Memory",
    "ON": true,
    "SUB": "Adds text"
   },
   {
    "NAME": "System prompt: No clichés",
    "ON": true,
    "SUB": "Adds text · system prompt"
   },
   {
    "NAME": "Your message",
    "ON": true,
    "SUB": "Your text goes here. Move it anywhere."
   }
  ]
 },
 "INSTALLED": [
  {
   "NAME": "Roleplay",
   "SUB": "Tool · 1.0.0 → 1.1.0",
   "UPDATE": "Update"
  },
  {
   "NAME": "Qwen Chat",
   "SUB": "AI site · 1.6.0 → 1.7.0",
   "UPDATE": "Update"
  },
  {
   "NAME": "DeepSeek",
   "SUB": "AI site · 1.1.0",
   "UPDATE": ""
  },
  {
   "NAME": "Memory",
   "SUB": "Message plugin · 2.4.0 → 2.5.0",
   "UPDATE": "Update"
  },
  {
   "NAME": "Sub-chats",
   "SUB": "Message plugin · 1.1.0",
   "UPDATE": ""
  },
  {
   "NAME": "Base64",
   "SUB": "Message plugin · 1.1.0",
   "UPDATE": ""
  }
 ],
 "OFFERS": [
  {
   "NAME": "Qwen Chat",
   "SUB": "Plugin · provider · 1.6.3"
  },
  {
   "NAME": "Paper",
   "SUB": "Plugin · theme · 1.0.0"
  }
 ],
 "FAILED": [],
 "SOURCES": [
  {
   "URL": "friend/pp-plugins",
   "ON": true,
   "KEY": "Key 3fa9c1d2…"
  }
 ],
 "RUNTIME": [
  {
   "NAME": "Screen",
   "SUB": "0.9.2 · built-in",
   "UPDATE": ""
  },
  {
   "NAME": "Chats",
   "SUB": "0.9.2 · built-in",
   "UPDATE": ""
  }
 ],
 "PROFILES": [
  "Story writing",
  "Writing feedback",
  "Plain"
 ],
 "PROFILE_DOT": true
}`;

const DEF_STY = `// Style sheet. Lines starting with // are notes.

// The mode you set by hand. The other one is built from it.
main dark

// Size of everything, in %. Text also follows text-scale (like the phone's font size).
scale 100
text-scale 100

// Lists: grouped (M3 segmented list, the default) or flat.
lists grouped

// Density: 0 (M3 default) down to -4. Each step takes 4 off rows, bars, fields and
// buttons (Material density: 4px interval; a 56 row goes down to 40 at -4).
density 0

// Motion: M3 scheme (standard or expressive), speed in % (0 = no motion).
motion standard
motion-speed 100
// An animation: "!name", then from / to (x, y, slide, scale, fade, turn), time
//   (short1..extra-long4 or ms), ease (standard, emphasized, ...-accelerate,
//   ...-decelerate, four numbers, or spring fast / default / slow).
// The layout plays it with !name> (opens), !name< (closes, played backwards), !name (both).
// Defining a built-in name (drawer, panel, expand) replaces that part's default.
!rise
from y 24 fade 0
to y 0 fade 1
time medium2
ease emphasized-decelerate

// Three seeds, from the PP wireframe (dark). Every other colour, in both modes, is built from them.
%primary #f0a068
%neutral #17181d
%neutral-variant #8f8b85
// Only %primary is needed. Also possible: %secondary, %tertiary, %error
//   (%neutral = backgrounds and text, %neutral-variant = outlines and muted text)

// To set another colour by hand, add its line, like: %error #ba1a1a
// Names: on-primary, secondary-container, on-secondary-container,
//   surface, on-surface, on-surface-variant, surface-container,
//   surface-container-high, surface-container-highest, outline, outline-variant,
//   error, on-error, toggle-on, toggle-knob

// Styles: "# name", then one prop per line. A blank line ends it.
//   background, color   a %colour or #hex
//   radius              corner size in px
//   text-size           1 to 5
//   text-weight         regular, medium, bold, or 100 to 900
//   gap, margin         0 to 4
//   width               px, or a % like 50%
//   grow                share of a row
//   align               start, center or end
//   ring                a %colour: a round outline (the wireframe's Find button)
// A style named after a letter styles every line with that letter:
//   b button, t text field, x toggle, s slider, dt date,
//   T text, I image, L list. An ID (b12, b_danger) adds to it.


# 12
background %secondary-container
color %on-secondary-container
radius 20

# bar
text-size 3
text-weight 600

# prim
background %primary
color %on-primary
align center

# danger
background %error
color %on-error

// Muted chips: tags that come from the chat, not this message. Used as C_muted.
# muted
color %outline

// The wireframe's Find button: a round accent outline. Used as b_find.
# find
ring %primary

// The site pill in the chat top bar: fully round, like the wireframe. Used as C_pill.
# pill
radius 999

// M3 supporting text (BodyMedium, on-surface-variant): T_hint
# hint
color %on-surface-variant
text-size 2

# black
background #222222
color #ffffff
`;

const CHT_LAY = `// TRY 1: PP Chats drawer in Iske, from the rewrite code (runtime-screen/lists.js drawer_render,
// chat_row, folder_rows) and the wireframe (Settings at the bottom). Draft only.
// Every "??" comment is something Iske can't say yet.

# Chat | ☰ > Chats | 🔍 > Find
## Find U ctrl+k f3 >> Find
## The chat screen, not written yet T

# Chats -- dfs | ✓ @select | ? @help | ✕ <

## New chat b_prim @chat_new | Folder b @folder_new

## Search chats, #tag t :: @UI.QUERY -- sr

## @TAGS C :: @UI.QUERY -- c

## Picked -- hd@UI.SELECTING-
### @SEL_TEXT T | Pin @pin_picked | Move >> Move to | Delete b_danger @delete_picked

## Found @FOUND L -- hd@UI.QUERY-
### @NAME > Chat -- n@STATUS
#### @TAGS_TEXT T

## Pinned @PINNED L -- e m1 hd@UI.QUERY
### @NAME > Chat -- n@STATUS ht@CURRENT
#### @TAGS_TEXT T
#### Unpin U hold @unpin
#### 📌 U hover @unpin

## @FOLDERS L -- m2 hd@UI.QUERY
### Folder @NAME @CHATS @FOLDERS

## @LOOSE L -- m1 hd@UI.QUERY
### @NAME > Chat -- n@STATUS
#### @TAGS_TEXT T

## On the site… >> On the site

## Settings > -- i@./settings ab

# Folder $name $chats $folders
// A folder uses itself for its subfolders; it stops where FOLDERS is empty.
## $name -- e | ✎ >> Folder menu
### $chats L -- m1
#### @NAME > Chat -- n@STATUS
##### @TAGS_TEXT T
### $folders L -- m2
#### Folder @NAME @CHATS @FOLDERS

# Move to
## Not written yet T
## Back <

# Folder menu
## Rename @folder_rename
## New chat here @chat_new_here
## Delete folder b_danger @folder_delete

# On the site
## Not written yet T
## Back <

# Settings
## Not written yet T
## Back <
`;

const CHT_DAT = `{
 "UI": {
  "QUERY": "",
  "SELECTING": false
 },
 "SEL_TEXT": "2 picked",
 "TAGS": [
  "#draft",
  "#rp",
  "#story"
 ],
 "FOUND": [],
 "PINNED": [
  {
   "NAME": "Harbour story",
   "STATUS": "Replying…",
   "TAGS_TEXT": "#story #draft #rp",
   "CURRENT": true
  }
 ],
 "FOLDERS": [
  {
   "NAME": "Worlds",
   "CHATS": [
    {
     "NAME": "Character sheet: Ilse",
     "STATUS": "",
     "TAGS_TEXT": "#rp #characters"
    },
    {
     "NAME": "Plot knots",
     "STATUS": "",
     "TAGS_TEXT": "#story"
    }
   ],
   "FOLDERS": [
    {
     "NAME": "Places",
     "CHATS": [
      {
       "NAME": "Harbour town",
       "STATUS": "",
       "TAGS_TEXT": "#rp"
      }
     ],
     "FOLDERS": []
    }
   ]
  },
  {
   "NAME": "Drafts",
   "CHATS": [],
   "FOLDERS": []
  }
 ],
 "LOOSE": [
  {
   "NAME": "Feedback on chapter 3",
   "STATUS": "new",
   "TAGS_TEXT": "#feedback #draft"
  },
  {
   "NAME": "Plain test",
   "STATUS": "",
   "TAGS_TEXT": ""
  }
 ]
}
`;

const FND_LAY = `// TRY 1: PP Find in Iske, from the rewrite code (runtime-screen/lists.js find_render,
// commands.js COMMANDS). The search itself is app code: the layout only shows FIND.

# Find -- dfu | ✕ <

## Find chats and functions t :: @FIND.QUERY -- sr

## Recent @FIND.RECENT C -- hd@FIND.QUERY
### @NAME @find_run

## Try C -- hd@FIND.QUERY
### model @find_try
### profile @find_try
### plugin @find_try
### prompt @find_try
### export @find_try
### folder @find_try

## In messages too: quotes for a phrase, #tag, in:folder, is:you T_hint -- hd@FIND.QUERY

## Chats @FIND.CHATS L -- hd@FIND.CHATS-
### @NAME > Chat

## Functions @FIND.FUNCTIONS L -- hd@FIND.FUNCTIONS-
### @NAME @find_run | @KEY T_hint -- ae
#### @PLACE T

## Settings @FIND.SETTINGS L -- hd@FIND.SETTINGS-
### @NAME @find_run
#### @PLACE T

## Messages @FIND.MESSAGES L -- hd@FIND.MESSAGES-
### @NAME > Chat
#### @SNIPPET T
`;

const FND_DAT = `{
 "FIND": {
  "QUERY": "pro",
  "RECENT": [{ "NAME": "Settings" }, { "NAME": "Bigger UI" }],
  "CHATS": [{ "NAME": "Prompt ideas" }],
  "FUNCTIONS": [
   { "NAME": "Edit this profile", "PLACE": "Message box", "KEY": "" },
   { "NAME": "Profiles", "PLACE": "Settings › Plugins", "KEY": "Ctrl+P" }
  ],
  "SETTINGS": [{ "NAME": "Prompt Library", "PLACE": "Settings › Prompt Library" }],
  "MESSAGES": [{ "NAME": "Harbour story · 2026-11-20 14:02", "SNIPPET": "…keep the prose tight and the **pro**file short…" }]
 }
}
`;

// Plugins is part of Settings: its screen replaces the Settings placeholder.
const PP_LAY = SET_LAY.replace('# Plugins\n## Not written yet T\n## Back <\n', PLG_LAY + '\n');
const PP_DAT = JSON.stringify({ ...JSON.parse(SET_DAT), ...JSON.parse(PLG_DAT) }, null, 2);
// The whole PP app in one layout: the chat screen, ☰ opens Chats, Quick edit is a
// bottom drawer, Settings holds Plugins. Built from the examples below.
const QE_LAY = DEF_LAY.replace('# Block $name', '# Quick row $name').replace('### Block @NAME', '### Quick row @NAME')
  .replace('# Quick edit\n', '# Quick edit -- d\n').replace(/\n# Settings\n[\s\S]*$/, '\n');
// [name, layout, data, screen it opens on (reached from the first screen)]
// TRY: toast ("+ ts", M3 snackbar) and banner ("+ bn"), opened with >> like a panel.
const NOTE_LAY = `# Home
## Delete chat >> Chat deleted
## Save >> Saved
## Safe mode >> Safe mode

// No number: 4 s, or until tapped when it has a button. ts2 = 2 seconds.
# Chat deleted -- ts
## Undo @undo

# Saved -- ts2

// Banner: the heading is the title, text lines are the message, buttons go on the right.
# Safe mode -- bn
## Plugins are off. Turn them on to use site plugins again. T
## Turn on @safe_off
`;

// TRY: a guide ("+ gd"). Steps light lines by name on a screen ("Name > Screen").
const GUIDE_LAY = `# Home
## Quick start >> Quick start
## Site > Sites "Where your message goes"
## Settings >

# Sites
## DeepSeek
## Qwen

# Settings
## Enter sends x :: @UI.ENTER "Shift+Enter makes a new line"
## Text size s

# Quick start -- gd
## Welcome "A short tour of the main parts."
## Site > Home
## Enter sends > Settings "Turn this on to send with the Enter key."
### Open Sites > Sites
## All set "Tap ? anytime for tooltips."
`;

// TRY 2: PP chat screen (try-chat.layout): plain list, bubbles, composer, Markdown.
const CHAT_LAY = "// TRY 2: PP chat screen and message bar in Iske, from ui-redesign/SPEC.md (Header, Replies,\n// Message bar, Long messages, Versions and branches). Chat looks (pl, bu, fl, ml) are TRY.\n// Every \"??\" comment is something Iske can't say yet.\n\n# Chat -- hd | ☰ > Chats -- bd@UNREAD | @TITLE T >> Chat sheet | @SITE_PILL C_pill >> Site menu -- bd@SITE_STATE bd@SITE_UPDATE | 🔍 b_find > Find | ? @help\n## Find U ctrl+k f3 >> Find\n\n// \"ab\" on a list: it follows new messages only when you are at the bottom;\n// scrolled up, a \"Jump to latest\" pill shows (\"N new\" when messages came in).\n## @MESSAGES L -- pl ab\n\n// Your message: a bubble on the right.\n// Long ones (over 8 lines / 600 chars) show 6 lines fading out + \"Show more\" (ec).\n### You -- hd@ROLE-reply\n#### @TEXT T -- bu ec\n#### ◂ @branch_prev -- hd@BRANCH_TEXT- | @BRANCH_TEXT T | ▸ @branch_next -- hd@BRANCH_TEXT-\n#### Copy @copy | Edit @edit\n\n// A reply: plain full-width Markdown.\n### @SITE -- hd@ROLE-user\n#### @TEXT T\n#### @FOOT_TEXT -- ec\n##### @THINKING T\n##### Sent with @SENT_WITH C\n##### Show the full text >> Full text\n// The foot is ONE row (wireframe): actions toggle, version arrows, time.\n// Opened: the actions, this reply's tags, then the chat's tags muted (C_muted).\n#### ⋯ -- ec | ◂ @version_prev -- hd@VERSION_TEXT- | @VERSION_TEXT T | ▸ @version_next -- hd@VERSION_TEXT- | @TIME T_hint\n##### Copy @copy | Quote @quote | Send again @send_again | Select text @select_text\n##### @OWN_TAGS C\n##### @CHAT_TAGS C_muted \"From the chat tags\"\n##### Add tag @tag_add\n\n// Message bar, stuck to the bottom: the box grows to 6 lines, its buttons sit under it.\n## Bar -- ab fl\n### Message t :: @DRAFT -- ml6\n### ⊕ > Quick edit | ⤢ @bigger | ▷ @send -- hd@REPLYING | ■ @stop -- hd@REPLYING-\n### Bigger U ctrl+e @bigger\n### Send U ctrl+enter @send\n\n// A reply finishing in another chat: a toast, tap to go there.\n# Reply ready -- ts\n## Open @open_ready\n\n# Chat sheet\n// Wireframe \"Chat\" sheet: the name row opens Rename, then tags, Actions,\n// Versions and branches, History.\n## @TITLE >> Rename\n### Rename T\n## Tags @TAGS C\n## Actions\n### Copy the whole chat @copy_chat\n### Share or export… @share\n### Pin to top x :: @CHAT.PINNED\n### Move to folder… > Move to\n#### @CHAT.FOLDER_TEXT T\n### Sub-chats > Sub-chats\n## Versions and branches\n### Switch with the arrows @versions_help\n#### Send again keeps the old reply. Edit and resend branches the chat from that message. T\n## History\n### @CHAT.SAVED_TEXT > History\n\n# Rename\n## Name t :: @CHAT.NAME_EDIT\n## Cancel < | Save @rename_save -- ae\n\n# Move to\n## @MOVE_TO L x :: @CHAT.FOLDER -- c\n## New folder… @folder_new\n\n# Sub-chats\n## New sub-chat here @subchat_new\n## @CHAT.SUBCHATS L\n### @NAME @subchat_open\n#### @SUB T\n\n// This chat's saved versions (git commits).\n# History\n## @CHAT.COMMITS L\n### @NAME @commit_open\n#### @TIME T\n\n// What was really sent for one reply (profile rows + your message).\n# Full text\n## @FULL_TEXT T -- nm\n## Copy @copy_full | Close <\n\n# Site menu\n## @SITE_LIST L x :: @CHAT.SITE -- c\n### @NAME\n## Open the site page > Site view\n\n// Site view (PP SPEC \"Site view\" + app siteview.js): one tab per site page with its\n// state dot, the address bar, reload, and what the page is linked to.\n# Site view -- hd | @SV.TITLE T | @SV.PILL C_pill >> Site menu\n## @PAGES L x :: @SV.PAGE -- ct | ⊕ @new_tab\n### @NAME -- bd@STATE | ✕ @close_tab -- hd@LINKED-\n## Address t :: @SV.URL | ↻ @reload\n## @SV.LINK_TEXT T -- hd@SV.LINKED- | Open chat b @open_chat -- hd@SV.LINKED-\n## Import this chat b_prim @import_page -- hd@SV.LINKED\n## The site page shows here. T_hint\n";
const CHAT_DAT = "{\n  \"TITLE\": \"Harbour story\",\n  \"SITE_PILL\": [\n    \"DeepSeek · V3 ⌄\"\n  ],\n  \"SITE_STATE\": \"ready\",\n  \"SITE_UPDATE\": true,\n  \"UNREAD\": true,\n  \"DRAFT\": \"\",\n  \"REPLYING\": false,\n  \"CHAT\": {\n    \"PINNED\": true,\n    \"SITE\": \"DeepSeek\",\n    \"NAME_EDIT\": \"Harbour story\",\n    \"FOLDER\": \"Top level (no folder)\",\n    \"FOLDER_TEXT\": \"Top level\",\n    \"SAVED_TEXT\": \"Saved 02:21 · 4 messages\",\n    \"SUBCHATS\": [\n      {\n        \"NAME\": \"Door lore\",\n        \"SUB\": \"3 messages\"\n      }\n    ],\n    \"COMMITS\": [\n      {\n        \"NAME\": \"reply: Frost held the ropes\",\n        \"TIME\": \"02:21\"\n      },\n      {\n        \"NAME\": \"you: Make it colder\",\n        \"TIME\": \"02:20\"\n      },\n      {\n        \"NAME\": \"seed Harbour story\",\n        \"TIME\": \"02:14\"\n      }\n    ]\n  },\n  \"TAGS\": [\n    \"#story\",\n    \"#draft\"\n  ],\n  \"SITE_LIST\": [\n    {\n      \"NAME\": \"DeepSeek\"\n    },\n    {\n      \"NAME\": \"Qwen\"\n    }\n  ],\n  \"MESSAGES\": [\n    {\n      \"ROLE\": \"user\",\n      \"TEXT\": \"Write the opening of a harbour story at dawn.\",\n      \"BRANCH_TEXT\": \"\"\n    },\n    {\n      \"ROLE\": \"reply\",\n      \"SITE\": \"DeepSeek\",\n      \"TEXT\": \"## Dawn\\nThe harbour woke **slowly**, gulls first, then the ropes.\\n\\n- fog on the water\\n- a bell, *twice*\\n\\n> Nobody sails before the bell.\\n\\nUse `ROPE_LEN` here:\\n```\\nrope = 40 m\\n```\",\n      \"FOOT_TEXT\": \"Thought for 4 s · sent with 3\",\n      \"THINKING\": \"Set the mood with sound before sight.\",\n      \"SENT_WITH\": [\n        \"Master prompt\",\n        \"Story & Prose\",\n        \"Your message\"\n      ],\n      \"VERSION_TEXT\": \"2/3\",\n      \"TIME\": \"02:16\",\n      \"OWN_TAGS\": [\n        \"#draft\"\n      ],\n      \"CHAT_TAGS\": [\n        \"#story\",\n        \"#rp\"\n      ]\n    },\n    {\n      \"ROLE\": \"user\",\n      \"TEXT\": \"Make it colder. Here are my notes for this part:\\n1. Frost on the ropes\\n2. Breath that hangs in the air\\n3. The bell sounds dull\\n4. Ice at the edge of the slipway\\n5. Gulls stay quiet\\n6. The harbourmaster wears two coats\\n7. Nets frozen stiff\\n8. A child counts the boats\\n9. Smoke from one chimney only\\n10. Keep it under 300 words\",\n      \"BRANCH_TEXT\": \"Branch 2/2\"\n    },\n    {\n      \"ROLE\": \"reply\",\n      \"SITE\": \"DeepSeek\",\n      \"TEXT\": \"Frost held the ropes stiff as iron.\",\n      \"FOOT_TEXT\": \"Thought for 2 s · sent with 3\",\n      \"THINKING\": \"Cold through touch.\",\n      \"SENT_WITH\": [\n        \"Master prompt\",\n        \"Your message\"\n      ],\n      \"VERSION_TEXT\": \"\",\n      \"TIME\": \"02:21\",\n      \"OWN_TAGS\": [],\n      \"CHAT_TAGS\": [\n        \"#story\",\n        \"#rp\"\n      ]\n    }\n  ],\n  \"PAGES\": [\n    {\n      \"NAME\": \"Harbour story\",\n      \"STATE\": \"busy\",\n      \"LINKED\": true\n    },\n    {\n      \"NAME\": \"Plot knots\",\n      \"STATE\": \"ready\",\n      \"LINKED\": true\n    },\n    {\n      \"NAME\": \"chat.deepseek.com\",\n      \"STATE\": \"idle\",\n      \"LINKED\": false\n    }\n  ],\n  \"SV\": {\n    \"PAGE\": \"Harbour story\",\n    \"URL\": \"https://chat.deepseek.com/a/chat/s/1f3c\",\n    \"LINKED\": \"Harbour story\",\n    \"TITLE\": \"AI page · DeepSeek\",\n    \"PILL\": [\n      \"Profile and site\"\n    ],\n    \"LINK_TEXT\": \"Linked to chat: Harbour story\"\n  },\n  \"MOVE_TO\": [\n    \"Top level (no folder)\",\n    \"Worlds\",\n    \"Drafts\"\n  ],\n  \"FULL_TEXT\": \"[Master prompt]\\nYou are a careful story editor.\\n\\n[Story & Prose]\\nWrite vivid, concrete prose. Keep the user's voice.\\n\\n[Your message]\\nWrite the opening of a harbour story at dawn.\"\n}\n";
// The chat block of the Chats example is swapped for the real chat screen (TRY 2).
const CHAT_BODY = CHAT_LAY.replace(/^(\/\/.*\n)+\n/, '');
const APP_LAY = CHT_LAY.replace(/\n# Settings\n## Not written yet T\n## Back <\n?/, '\n')
  .replace('# Move to\n## Not written yet T\n## Back <\n', '')
  .replace(/# Chat \| ☰ > Chats \| 🔍 > Find\n[^\n]*\n[^\n]*\n/, CHAT_BODY)
  + '\n' + QE_LAY + '\n' + FND_LAY.replace(/^\/\/.*\n/gm, '') + '\n' + PP_LAY;
const APP_DAT = JSON.stringify({ ...JSON.parse(CHAT_DAT), ...JSON.parse(DEF_DAT), ...JSON.parse(PP_DAT), ...JSON.parse(CHT_DAT), ...JSON.parse(FND_DAT) }, null, 2);

const WELCOME_LAY = "// TRY 1: PP first launch, from ui-redesign/SPEC.md \"Welcome and log in\". Not tested, up for refinement.\n// Full screen. Log in happens inside the real site view; a card there says when PP sees you are in.\n\n# Welcome -- hd\n## PromptPipe T -- ac\n## Your prompts, your sites, one place. T_hint -- ac\n## Use the AI chat sites you already have, with your own prompts and profiles. T\n## Start b_prim > Pick a site\n\n# Pick a site\n## Which chat site do you want to use? T\n## @SITES L x :: @PICKED -- c\n### @NAME\n## Next b_prim > Log in -- hd@PICKED-\n## Later @skip_login\n\n# Log in\n## @PICKED_TEXT T -- bd@LOGIN_STATE\n## PromptPipe has no AI of its own. It uses the chat site for you, like you would. T\n## How it works\n### 1. Tap Open site. T\n### 2. Log in like normal. T\n### 3. Come back here. T\n## Open site b_prim @open_login > Site view\n## Good to know -- ec\n### You log in on the site's own page, not in a PromptPipe form. T\n### Use an account you can afford to lose. T\n### Sites may limit automated use. T\n## I am logged in @mark_logged_in\n## Later @skip_login\n\n// The site's own page, with a card at the bottom while you log in.\n# Site view -- hd | @SV.TITLE T\n## @PAGES L x :: @SV.PAGE -- ct\n### @NAME -- bd@STATE\n## Address t :: @SV.URL | ↻ @reload\n## The site page shows here. T_hint\n## Logging in -- ab hd@LOGGED_IN\n### Log in like normal. PromptPipe tells you when it sees you are in. T\n### I am logged in @mark_logged_in\n## Logged in -- ab hd@LOGGED_IN-\n### Logged in. I can see the chat box. T\n### Done @done_login\n";
const WELCOME_DAT = "{\n  \"SITES\": [\n    { \"NAME\": \"Qwen Chat\", \"NOTE\": \"Free, works without a phone number\" },\n    { \"NAME\": \"DeepSeek\", \"NOTE\": \"Free, good at long writing\" }\n  ],\n  \"PICKED\": \"DeepSeek\",\n  \"PICKED_TEXT\": \"DeepSeek: not logged in\",\n  \"LOGIN_STATE\": \"off\",\n  \"LOGGED_IN\": false,\n  \"PAGES\": [{ \"NAME\": \"Log in · DeepSeek\", \"STATE\": \"busy\" }],\n  \"SV\": { \"PAGE\": \"Log in · DeepSeek\", \"URL\": \"https://chat.deepseek.com/sign_in\", \"TITLE\": \"Log in · DeepSeek\" }\n}\n";

const EXAMPLES = [
  ['PP app', APP_LAY, APP_DAT],
  ['Quick edit', DEF_LAY, DEF_DAT],
  ['Settings', PP_LAY, PP_DAT],
  ['Plugins', PP_LAY, PP_DAT, 'plugins'],
  ['Chats', CHT_LAY, CHT_DAT, 'chats'],
  ['Find', FND_LAY, FND_DAT],
  ['Toast & banner', NOTE_LAY, '{}'],
  ['Chat screen', CHAT_LAY, CHAT_DAT],
  ['Welcome and log in', WELCOME_LAY, WELCOME_DAT],
  ['Guide', GUIDE_LAY, '{ "UI": { "ENTER": false } }'],
];

export { DEF_STY, EXAMPLES };
