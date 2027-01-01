# Choosing the moving part

These are examples of reasoning from an action to a response. Borrow a relationship that fits the task, even if the component has a different name.

## Everyday work

| Brief | The uncertainty | A useful decision | Leave still |
|---|---|---|---|
| Add password visibility | Did I reveal it? | Switch the action label between Show and Hide. Preserve the caret and current value. | The text itself, especially during typing |
| Build a billing interval picker | Which price am I seeing? | Update the selection, amount and period together. Glide one marker between the options. | Price digits, currency and surrounding layout |
| Add a quantity stepper | Did it go up, and by how much? | Move only the digits that changed, in the direction of the press. Update the total instantly. | The total, the buttons and the row |
| Let people bookmark a result | Will I find it later? | Fill the ribbon on selection and expose the pressed state. Restore it and offer retry if persistence fails. | Other results and the list's scroll position |
| Add filters to search | Did that filter apply? | Mark the chosen option immediately. Update the result count when the latest query resolves. | Rows common to both results |
| Create a collapsible outline | Which section opened? | Point the disclosure indicator down and expose expanded state. Restore focus to the trigger if closing would hide focus. | Neighbouring text and the reader's anchor |
| Create a sortable queue | Where will the item land? | Show a gap at the proposed destination. On drop settle the same item into it. Offer Move up and Move down with a position announcement. | Unaffected rows |
| Add an upload | Can I leave yet? | Show the filename immediately, real progress if known, then a receipt or retry in the same row. | Completed uploads |
| Show a field error | What needs my attention? | Place specific correction text beside the field and associate it programmatically. Validate at a useful boundary such as blur or submit. | The field, caret and submit button |
| Build a drawing tool | What will this brush do? | Track the contact point with a brush footprint scaled to the selected width. Remove it on exit or cancel. | Toolbars and canvas position |
| Display live readings | Which value needs action? | Mark a threshold crossing with a persistent symbol and label. Deduplicate repeated alerts. | Normal samples and historical plots |

## Same object, different job

**Product page for an audio editor.** Someone considering silence removal needs to see what gets cut. Draw two waveform regions with a quiet interval. Mark that interval, bring the second region towards the first, hold the joined waveform, then restore the sample. Make the headline explain the benefit even with motion disabled. [Try the feature page](../assets/examples/studio.html).

**Working audio editor.** Dragging a trim handle updates the boundary and time readout continuously. On release keep the chosen boundary. Cancel restores the last committed time. Supply a numeric time input for precision and keyboard use. A replay here would look like lost work.

**Episode settings.** Someone selecting a channel format needs to know which option is selected. Use a native group, update the description immediately and let the selection marker travel. A separate switch can keep its platform behaviour. [Try the settings page](../assets/examples/settings.html).

## Design a feature preview from a verb

1. Take the verb from the actual product promise. If the copy only says “powerful analytics”, inspect the feature before choosing a story. A comparison, an anomaly alert and a trend have different visual evidence.
2. Find the smallest recognisable sample. For “assign a reviewer”, show a document, two names and an assignee slot. Keep names legible. Put the pieces that change on separate layers.
3. Plan the resting frame first. A reviewer is already assigned. During replay highlight the other person, transfer their avatar to the slot and settle the matching name. Pause, then restore the original assignment. Keep a stable frame so the eye can compare.
4. Give nearby previews different verbs. A chart can trace a trend and mark its peak. A publishing sample can depress a miniature control and accent a receipt. Avoid replaying every sample when one is activated.
5. Remove the outer lift, glow, pointer trail and other extras in turn. Keep only those that carry information or suit an explicit art direction. Test the still frame again.

For a genuinely interactive sandbox, let people keep their edits. Put reset behind an explicit action and make simulated results clear.
