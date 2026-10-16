---
name: genealogy-platform-standards
description: Guidelines for building the Genealogy Registry platform, focusing on the "Digital Ledger" aesthetic and robust Vietnamese family tree data management. Use this skill when creating UI, handling member data, or implementing genealogy-specific logic.
license: MIT
metadata:
  author: antigravity
  version: "1.0.0"
---

# Genealogy Platform Standards

This skill defines the technical and aesthetic standards for the Genealogy Registry project. It ensures consistency across the "Digital Ledger" interface and accuracy in representing Vietnamese family heritage.

## 1. Design Aesthetic: "The Digital Ledger"

The platform must feel like a premium, modern, and trustworthy archive of family history.

### Color Palette (Tailwind tokens)
- **Primary:** `text-stone-900` / `bg-stone-50` (The foundation)
- **Accent (Heritage):** `text-accent` (#623f27) / `bg-accent` (Used for primary actions)
- **Gold (Honoring):** `text-gold` (#b48530) (Used for highlights, status, or premium indicators)
- **Emerald (Growth):** `text-emerald` (#166534) (Used for success states or active lineage)

### UI Patterns
- **Glassmorphism:** Use `bg-white/80 backdrop-blur-md` for overlays and modals.
- **Typography:** 
  - Use `font-heading` for titles and section headers.
  - Use `.vn-label` (uppercase, tracked) for metadata labels.
- **Micro-animations:** 
  - Use `.animate-fade-in` for new content entry.
  - Use `.animate-pulse-subtle` for interactive heritage elements (like the map or active nodes).
  - Hover states should be smooth (`transition-all duration-200`).

## 2. Vietnamese Genealogy Standards

### Data Representation
- **Naming:** Always support the full Vietnamese name structure (Họ + Tên đệm + Tên chính). Avoid stripping accents.
- **Dates:** Support both Solar and Lunar calendars where applicable.
- **Gender Icons:** Use respectful and clear indicators.
- **Avatars:** Always use `MemberAvatar` or the `getAvatarSrc` utility to ensure fallback to `avatar.jpg` (male) or `avatar-female.jpg` (female).

### Relationship Logic
- **Direct Lineage:** Highlight direct ancestors/descendants with stronger visual weights.
- **Branches:** Use `rd3t-link` for tree connectors with consistent stroke colors (`#d6af37` for normal, `var(--color-accent)` for active).

## 3. Technical Implementation

### Reusable Components
- **Buttons:** Use `.btn-primary` for main actions.
- **Inputs:** Use `.vn-input` and `.vn-label-section` for consistent forms.
- **Layouts:** Use `AuthSplitLayout` for authentication-related pages.

### Performance
- **Map Rendering:** Use `useMemo` for path calculations in SVG maps.
- **Tree Rendering:** Implement efficient node updates to prevent re-renders of the entire family tree.

## 4. Interaction Principles

- **Mobile First:** Ensure all forms and tree views are usable on mobile devices, as many users are older family members using smartphones.
- **Feedback:** Every interaction (save, delete, invite) must have a visual confirmation (Toast or subtle animation).
- **Empty States:** Never show a blank screen. Use illustrative empty states (e.g., "Bắt đầu ghi chép gia phả của bạn").
