# Threads in Chrome, step by step

Seen working in December 2026 at a 1568x744 page. Positions move, so find elements or look at a screenshot instead of trusting remembered coordinates.

## Connect

1. Read the `chrome-browser` skill if it is available. Load in one ToolSearch call: `select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__find,mcp__claude-in-chrome__file_upload,mcp__claude-in-chrome__browser_batch,mcp__claude-in-chrome__get_page_text,mcp__claude-in-chrome__tabs_close_mcp`
2. Open `https://www.threads.com/@<account>` with `newTab: true`. Tab ids from earlier sessions do not work.
3. Check that the page shows **Edit profile**. If not, Chrome is signed out or on another account: ask the user to sign in or switch, and wait.

If Chrome is not connected, ask the user to open Chrome and check the Claude extension. Finish the draft and media meanwhile.

## The main danger: keyboard shortcuts

When no text box has focus, letters are shortcuts: they like, save, repost or change page. So **take a screenshot and see the cursor or the open dialog before every `type`**. Never batch "click the box, type" on a box that has not been seen open.

In the small inline "Reply to..." box, Enter **sends**. The rest of the text then becomes shortcuts. Type one line only there, or use shift+Enter between lines. Line breaks are safe in the large composer dialog.

If text went astray: stop, take a screenshot, look at the post and the account's Reposts tab, and undo any like, save, repost or follow that you caused. Tell the user.

Take a fresh screenshot in its own call before the first click on a page. In auto mode, a click on a screen that was not captured yet is refused.

## New post

1. Click "What's new?" on the profile. The first click after a load often does nothing. Take a screenshot; click again only if the dialog is not open.
2. Click the text area in the dialog and type the caption.
3. `find` "file input type=file" and `file_upload` to its ref. Paths must be inside folders the session can read, and all files in one call must total under 10 MB. Several pictures can go in one call, in order. For more, make another call to the same ref after the first files appear; they are added at the end. Do not click the media button: it opens a system window you cannot control.
4. Wait about 5 seconds and take a screenshot. Check the number and order.
5. Topic: click the topic field beside the account name, type it, pick the match from the list. Skip it if none was approved.
6. Click **Add to thread** and type the first comment in the second box.
7. Scroll the dialog, and compare account, caption, media, topic and comment with the approved draft. Fix differences.
8. Click **Post** once. Wait about 10 seconds for "Posted".

## Check it

Open the profile, then the post itself. Read the text with `get_page_text`, look at the media, see that the first comment is there and complete, and that the heart and repost icons are not filled. Copy the post's address for the user. Close the tabs you opened.

## Comment on a published post

Prefer the larger composer: click the reply icon and, if a dialog opens, type there. For the inline box, keep it to one line. Take a screenshot before sending. A comment can be corrected shortly after posting from its **...** menu, Edit.

## Edit the profile

**Edit profile** opens a dialog, and each field opens another. Wait and look before typing. Press the inner Done, then the outer Done, reload and check. A phone with the same screen open can overwrite the change, so tell the user to cancel it there.

## Reference posts

Share links redirect to the post. `get_page_text` gives the text and replies. Click a picture to see it large, and use the arrows for the rest. For a video, take a few screenshots as it plays.
