---
title: Check which flash chip your Nokia 808 has
summary: Some 808s have a Hynix flash chip that tends to die after years of use, others a Toshiba one that does not. Here is how to tell which one you have, plus the life timer code.
order: 7
tags: ["808", hardware, nand, emmc]
updated: 2026-12-11
---

The Nokia 808 PureView is known for **NAND deaths**: the built-in flash chip (eMMC) fails and the phone stops booting. It does not hit every 808. Two makers supplied the chip:

- **Hynix**: lower quality. Reports say around 5 to 6 years of steady use can kill it.
- **Toshiba**: not known to fail this way.

If you are buying or keeping an 808 for the long run, a Toshiba unit is the one to have.

## How to check

1. Install [PhoNetInfo](/apps/phonetinfo/) on the 808. It is unsigned, so first set *Software installation* to **All** in App. manager > Options > Settings.
2. Open PhoNetInfo. It starts on the **General** page.
3. Scroll down to **Memory CID (drive E:)**. Drive E: is the 808's built-in 16 GB mass memory.
4. Read the `MID` (manufacturer ID) and `PNM` (product name):

| Maker | MID | PNM looks like |
|---|---|---|
| Toshiba | `17` (hex 0x11) | `016G4B`, `016G8B` or `MMC16G` |
| Hynix | `144` (hex 0x90) | names Hynix |

The MID numbers are the standard JEDEC manufacturer IDs that every eMMC chip reports.

## Example

The site owner's white 808 (firmware 112.020.0311) shows:

```
MID: 17 | OID: 256 | PNM: 016G4B
```

MID 17 and OID 256 (0x100) both point to Toshiba.

![PhoNetInfo Memory CID line on a Nokia 808](/media/phonetinfo/1.png)

## Bonus: the life timer

To see how much call time a phone has had, type this on the dialer:

```
*#92702689#
```

(`*#WAR0ANTY#` on the keypad.) A new, unused phone shows `000000:00`.

![Life timer on a Nokia 808](/media/phonetinfo/3.png)
