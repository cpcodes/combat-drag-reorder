# Combat Drag Reorder

A minimal Foundry VTT module that lets the GM **drag combatants in the Combat Tracker to reorder them**. Drop a combatant in the **upper half** of another row to place it above, or the **lower half** to place it below; its initiative is set to the **midpoint of its two new neighbours** (with sensible handling at the top and bottom of the list).

- **Foundry compatibility:** v13 – v14
- **System-agnostic**, **GM-only**, zero dependencies (~90 lines).

## Installation

In Foundry: **Add-on Modules → Install Module**, and paste this manifest URL:

```
https://github.com/cpcodes/combat-drag-reorder/releases/latest/download/module.json
```

## Settings

- **Break ties on drop** *(world setting, default: off)* — when you drop a combatant between two others that share the same whole-number initiative, nudge the lower of those two apart so the drop lands in its own distinct slot. Leave it **off** if you use combatant grouping (tied initiatives are preserved); turn it **on** when you deliberately want a distinct slot. When on, it only ever changes the dropped combatant and one neighbour.

## Credits & acknowledgements

This module exists thanks to **[Combat Enhancements](https://gitlab.com/asacolips-projects/foundry-mods/combat-enhancements)** by **Asacolips** — its combat-tracker drag-reorder feature is exactly what this module reproduces, and studying how it worked directly shaped this implementation. Combat Enhancements provided the feature for earlier Foundry versions but isn't maintained for v14.

Because Combat Enhancements is distributed **without a license** (all rights reserved), this is **not a fork**: it is an independent reimplementation written from scratch for v13/v14 that shares the *behaviour* but **none of the original source code**. Full credit for the original idea and design belongs to Asacolips.

## AI assistance

Built with help from **Claude (Anthropic)**. Per Foundry's [AI Content Policy](https://foundryvtt.com/article/ai-policy/) (updated 2026‑03‑18), AI-assisted packages are **not required to disclose** that usage — this note is provided voluntarily, and the package is **not** designated "Zero AI." All code is original and is intended to be fully understandable, modifiable, and maintainable by the author.

## License

[MIT](LICENSE)
