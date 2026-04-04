# BodyMap — Brand Guidelines

**Brand Direction: Ember & Cream**

Warm, grounded, interior. The visual language of a held breath slowly released — terracotta earth, dusty rose, cream warmth. Safe like firelight. Still like a hand placed gently on the chest.

---

## Color Palette

### Primary Palette

| Name       | Hex       | Role                                          |
|------------|-----------|-----------------------------------------------|
| Ember      | `#2C1010` | Deepest background, nav bar                   |
| Terracotta | `#5C2A2A` | Secondary dark surface                        |
| Blush      | `#9E4F4F` | Body map fill, body copy                      |
| Rose       | `#D4A0A0` | Muted text, captions, unselected body regions |
| Petal      | `#F0DDD8` | Unselected chips, card borders                |
| Cream      | `#FAF5F2` | Page background                               |

### Accent & Semantic

| Name       | Hex       | Role                                            |
|------------|-----------|-------------------------------------------------|
| Ochre      | `#A06030` | Primary accent — resonance, CTA, selected state |
| Honey      | `#D4904A` | Ochre highlight                                 |
| Warm Tint  | `#FAE8CC` | Ochre background tint                           |
| Sage       | `#6E8A7A` | Calm / secondary semantic                       |
| Alert      | `#A84040` | Crisis / safety banner only                     |

---

## Color Roles

| Role                | Value                         | Notes                              |
|---------------------|-------------------------------|------------------------------------|
| Page background     | `#FAF5F2` — Cream             |                                    |
| Card surface        | `#FFFFFF` + `#F0DDD8` border  | White with Petal stroke            |
| Primary text        | `#2C1010` — Ember             | Headings, labels                   |
| Body copy           | `#9E4F4F` — Blush             | Hypotheses, descriptions           |
| Muted text          | `#D4A0A0` — Rose              | Captions, secondary labels         |
| CTA / selected      | `#A06030` — Ochre             | Buttons, selected chips, resonance slider |
| Body map (default)  | `#D4A0A0` — Rose              | SVG region default fill            |
| Body map (selected) | `#A06030` fill + stroke       | Ochre at 0.35 opacity fill         |
| Nav background      | `#2C1010` — Ember             | Bottom nav bar                     |
| Unselected chip     | `#F0DDD8` — Petal             |                                    |
| Alert               | `#A84040`                     | Safety banner only                 |

---

## Typography

All type is set in system UI (sans-serif). No decorative typeface.

| Level   | Size  | Weight | Color                | Notes                             |
|---------|-------|--------|----------------------|-----------------------------------|
| Display | 26px  | 500    | `#2C1010` Ember      | Tracking −0.02em, line-height 1.2 |
| Heading | 17px  | 500    | `#5C2A2A` Terracotta | Line-height 1.4                   |
| Body    | 15px  | 400    | `#9E4F4F` Blush      | Line-height 1.6                   |
| Caption | 13px  | 400    | `#D4A0A0` Rose       | Line-height 1.5                   |

**Sample copy by level:**

- **Display:** "Your body is speaking."
- **Heading:** "What sensations are you noticing right now?"
- **Body:** "This might be what anxiety feels like in your body — tightness in the chest, a kind of held breath."
- **Caption:** "Select all that apply. You can change your mind."

---

## Voice & Tone

**Quiet, not cold**
Minimal copy. Short sentences. No exclamation marks. Space to breathe.

**Curious, not clinical**
"This might be…" not "You are experiencing…". Always hypotheses, never diagnoses.

**Patient, not urgent**
No progress bars. No streaks. No nudges. The app waits for you.

**Precise, not detached**
Uses specific sensory language. Validates complexity. Never oversimplifies.

---

## App Icon

Three concepts under consideration — all share the same visual grammar:

- **Dark ember field** (Ember `#2C1010` or Terracotta `#5C2A2A` background)
- **Warm rose silhouette** in Blush/Rose tones
- **Single ochre point** — the moment of noticing

| Option | Description |
|--------|-------------|
| A — Form | Concentric ellipses representing bodily form; ochre center dot |
| B — Depth rings | Layered body silhouette with nested opacity rings; ochre core |
| C — Signal | Parallel curved lines like a signal or breath; ochre focal point |

The ochre dot across all three options represents the act of noticing — the central metaphor of the product.

---

## UI Components

### Descriptor Chips

- **Unselected:** `#F0DDD8` fill, `#D4A0A0` border, `#5C2A2A` text
- **Selected / high resonance:** `#A06030` fill, `#FAE8CC` text
- Shape: full pill (`border-radius: 999px`), 5px 12px padding, 12px font

### Resonance Slider

- Track: `#F0DDD8`
- Fill: `#A06030` (Ochre)
- Thumb: `#A06030` with `#FAF5F2` border, 14px circle
- Value label: `#A06030`, 13px, weight 500

### Primary Button

- Background: `#2C1010` (Ember)
- Text: `#F0DDD8` (Petal), 13px weight 500
- Padding: 11px 20px, `border-radius: 12px`

### Navigation Tabs

- Active tab background: `#5C2A2A` (Terracotta), `border-radius: 8px`
- Active tab label: `#F0DDD8`, 11px weight 500
- Inactive label: `#D4A0A0` (Rose), 11px

### Hypothesis Card

- Container: `#FFFFFF`, `border-radius: 12px`, `0.5px solid #F0DDD8`
- Title: 15px weight 500, `#2C1010`
- Body text: 12px, `#9E4F4F`, line-height 1.5
- Resonance bar: `#F0DDD8` track, `#D4904A` fill
- Resonance value: 12px weight 500, `#A06030`
- Resonance label: 11px, `#D4A0A0`
- Unselected / lower resonance card: 0.6 opacity

---

## Design Principles

- **Still surfaces** — avoid noise, decoration, or visual urgency
- **Single warm signal** — ochre is used sparingly as the one active element in a scene; it should never compete with itself
- **Warmth over brightness** — use layered terracottas and creams rather than high-contrast whites
- **Interiority** — UI should feel like looking inward, not outward
