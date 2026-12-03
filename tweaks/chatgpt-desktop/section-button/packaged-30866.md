# Packaged ChatGPT desktop build 30866

The archived builder targets **`26.1120.50957` (30866)** and requires the exact `ChatGPT-Patched-v3.app` baseline. Its stock archive fingerprint is `676da22e1e919bad36356e03757c91d9923d786b822d94059f485a84cd3ef236`. That input is no longer available here. The [signed runtime recipe](README.md) uses a different build.

From this directory, with the matching baseline and a fresh output path:

```sh
baseline="/path/to/ChatGPT-Patched-v3.app"
candidate_dir=$(mktemp -d)
candidate="$candidate_dir/ChatGPT-Section-30866.app"
python3 -B build_30866.py "$baseline" "$candidate" --manual-short-recents
node test_30866.cjs "$candidate" --manual-short-recents
```

Omit `--manual-short-recents` in both commands to retain automatic paging. The packaged candidate uses ad-hoc signing, and native App Tools rejected its identity. Isolate the candidate’s profile from the everyday history. [Build and signing record](https://github.com/almirsarajcic/harness-tweaks/blob/4b3745f/tweaks/chatgpt-desktop/section-button/README.md#verification-by-revision-on-build-30866) · [Conversation compatibility](../../../repairs/chatgpt-desktop/conversation-compatibility.md)
