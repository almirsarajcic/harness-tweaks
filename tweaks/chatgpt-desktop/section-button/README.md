<a name="section-button-on-chat-rows"></a>

# Signed ChatGPT desktop tweak for build 28661

The chat-row example adds **Copy deep link** and **Section** and brings **Fork** and **Project** to the top of **More**. The Section button uses the app’s picker. Choose another section to move the chat, or choose its checked section to clear membership.

[Single-tweak recipe](../../../workflows/create-desktop-tweak.md#try-one-example) · [Available groups](../README.md#choose-what-to-enable)

## Run the tweak in the signed renderer

Start in this directory with Python 3.11+, Node.js 24, macOS signing tools, and the OpenAI-signed stock app **28661 (`26.1111.71025`)**. The stock `app.asar` SHA-256 is `8e84a27e1cade4406a60854d2ae850e330d1de5c3dab5627b2a95c76fe685284`.

```sh
stock_app="/path/to/signed/ChatGPT.app"
bash verify-offline.sh "$stock_app"
CHATGPT_TWEAK_PROMPT_SOURCE="$PWD/prepared-base-starters.md" \
  node verify_runtime_28661.mjs "$stock_app" --prepared-bases
```

The offline check uses a temporary archive and the bundled starter. The runtime verifier checks the signature and loaded replacements in a fresh profile. Add `--keep-open` for a native trial. Check hover, exact link copy, and Section move and clear on disposable chats. Restore their original sections and close the isolated window to end the trial. [Desktop UI testing with CuaDriver](../../../workflows/create-desktop-tweak.md#test-the-desktop-ui)

<a name="build-and-test-30866"></a>
<a name="update-the-stable-app"></a>
<a name="bundle-identity-and-permissions"></a>
<a name="verification-by-revision-on-build-30866"></a>

## When the desktop version changes

The builder stops if the stock fingerprint or exact matches differ. Builds 36969 and 33981 support local chat-row actions and the `⌘.` shortcut. [36969 coverage](preview-36969.md) · [33981 coverage](preview-33981.md)

For a new build, see the [desktop porting workflow](../../../workflows/port-desktop-tweak.md) and [interaction checklist](verification.md#porting-checks). The [30866 packaged experiment](packaged-30866.md) has its own baseline and commands.

<a name="current-28661-verification"></a>
<a name="earlier-offline-checks-on-build-28661"></a>
<a name="earlier-signed-results"></a>
<a name="composer-mention-verification"></a>
<a name="local-base-prompt-and-fork-verification"></a>
<a name="project-specific-fork-menu-proposal"></a>
<a name="repeat-the-fork-menu-check"></a>

## Verification record

[Signed demo results](verification.md#current-28661-verification) · [Composer mention checks](verification.md#composer-mention-verification) · [Prepared-base checks](verification.md#local-base-prompt-and-fork-verification)

### 2 December continuous retakes

[Recording results and remaining checks](verification.md#2-december-continuous-retakes)

## Everyday profile

[My launchers, snapshot, and rollback](local-setup.md#everyday-profile)
