# OtpField - @zyncat/ui/otp-field

Group: forms
Docs: https://ui.zyncat.app/otp-field

Segmented one-time code; auto-advance, paste-to-fill.

length, group, error, success, readOnly, size. `success` tints the slots with the accent and
ripples across them as it turns on; `readOnly` holds the digits while the code is checked.

```tsx
<OtpField length={6} group={3} value={code} onChange={setCode} />
```
