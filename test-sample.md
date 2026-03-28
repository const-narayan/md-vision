---
title: The Ultimate Markdown Test Suite
author: Narayan
version: 1.0.0
description: Exhaustive test document for Markdown Viewer Pro
tags: [markdown, test, benchmark, exhaustive]
---

# The Ultimate Markdown Test Suite

This document tests **every single scenario** supported by the Markdown Viewer extension. Scroll down to see text formatting, layout elements, GitHub Flavored Markdown (GFM), Mermaid diagrams, and complex edge cases.

---

## 1. Headings

# Heading Level 1
## Heading Level 2
### Heading Level 3
#### Heading Level 4
##### Heading Level 5
###### Heading Level 6

---

## 2. Text Formatting

### Basic Inline
- **Bold text** (asterisks) and __Bold text__ (underscores)
- *Italic text* (asterisks) and _Italic text_ (underscores)
- ***Bold and Italic*** text
- ~~Strikethrough text~~
- `Inline code` with backticks

### Custom Inline Extensions
- Highlights: ==This text is beautifully highlighted==
- Subscript: Water is H~2~O
- Superscript: The area is \pi r^2^

---

## 3. Lists

### 3.1 Unordered Lists

* Asterisk item 1
* Asterisk item 2
  * Nested item 2a
  * Nested item 2b
    * Deep nested item

- Dash item 1
- Dash item 2

### 3.2 Ordered Lists

1. First ordered item
2. Second ordered item
   1. Nested ordered 2.1
   2. Nested ordered 2.2
3. Third ordered item

### 3.3 Task Lists (GFM)

- [x] Write code
- [x] Test code
- [ ] Ship code
- [ ] Take a nap

---

## 4. Blockquotes

> Basic blockquote.
> It can span multiple lines.

> Nested blockquotes
>> Are totally possible
>>> And go even deeper

> Blockquotes with **markdown**
> - Item 1
> - Item 2

---

## 5. GitHub Alerts / Admonitions

> [!NOTE]
> **Note:** Useful for highlighting information that users should securely take to heart.

> [!TIP]
> **Pro Tip:** Great for best practices or helpful shortcuts.

> [!IMPORTANT]
> **Important:** Crucial information necessary for users to achieve success.

> [!WARNING]
> **Warning:** Critical content demanding immediate user attention due to potential risks.

> [!CAUTION]
> **Caution:** Negative potential consequences of an action.

---

## 6. Code Blocks & Syntax Highlighting

### JavaScript
```javascript
function factorial(n) {
  if (n === 0 || n === 1) return 1;
  return n * factorial(n - 1);
}
console.log(factorial(5));
```

### Python
```python
def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b

print(list(fibonacci(10)))
```

### CSS
```css
.markdown-viewer {
  display: flex;
  justify-content: center;
  align-items: center;
  color: var(--vscode-editor-foreground);
}
```

### Diff (Red/Green highlighting)
```diff
- const oldVariable = 42;
+ const newVariable = "Hello World";
```

### Unspecified Language
```
This is a plain code block without a language specify.
It should just render as standard pre-formatted text.
```

---

## 7. Math / LaTeX (KaTeX)

### Inline Math
Euler's identity: $e^{i\pi} + 1 = 0$
Quadratic formula: $x = \frac{-b \pm \sqrt{b^2-4ac}}{2a}$

### Block Math
The Navier-Stokes equations for incompressible flow:

$$
\frac{\partial \mathbf{u}}{\partial t} + (\mathbf{u} \cdot \nabla) \mathbf{u} = -\frac{1}{\rho}\nabla p + \nu \nabla^2 \mathbf{u} + \mathbf{f}
$$

Maxwell's equations:

$$
\begin{aligned}
\nabla \cdot \mathbf{E} &= \frac{\rho}{\varepsilon_0} \\
\nabla \cdot \mathbf{B} &= 0 \\
\nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
\nabla \times \mathbf{B} &= \mu_0\left(\mathbf{J} + \varepsilon_0\frac{\partial \mathbf{E}}{\partial t}\right)
\end{aligned}
$$

---

## 8. Tables (GFM)

| Left-Aligned  | Center Aligned  | Right Aligned |
| :---          |     :---:       |          ---: |
| Apple         | Red             | $1.20         |
| Banana        | Yellow          | $0.80         |
| Pineapple     | Brown/Yellow    | $3.50         |

Tables with inline formats:

| Feature | Status | Notes |
|---------|--------|-------|
| Math    | ✅     | $x=y$ |
| Alerts  | ✅     | `> [!NOTE]` |
| Code    | ✅     | `console.log()` |

---

## 9. Links and Images

### 9.1 Links
- Basic link: [Markdown Guide](https://www.markdownguide.org)
- Link with title: [Google](https://google.com "Go to Google")
- Auto-linked URL: https://github.com

### 9.2 Images
- Remote image:
![VS Code Logo](https://upload.wikimedia.org/wikipedia/commons/9/9a/Visual_Studio_Code_1.35_icon.svg)

- Local/Relative image (Will render if `./example.png` exists in your workspace):
![Local Image](./example.png "Local Test Image")

---

## 10. Footnotes

Here is a paragraph that needs a citation.[^citation]
And here is a deeply complex footnote.[^complex]

[^citation]: This is the citation text at the bottom.
[^complex]: This footnote has multiple blocks.

    Like this code block inside a footnote:
    ```javascript
    console.log("Footnotes are awesome");
    ```

---

## 11. Collapsible Sections (Details)

<details>
<summary>Click to expand and reveal hidden content</summary>

You can put HTML or Markdown inside collapsible sections.

- **This** is bold
- Here is an equation: $E=mc^2$
- And a table:

| Hidden | Table |
|--------|-------|
| 1      | 2     |

</details>

---

## 12. Mermaid Diagrams (Exhaustive)

### 12.1 Flowchart
```mermaid
graph TD
    A[Hard Edge] -->|Link text| B(Round Edge)
    B --> C{Decision}
    C -->|One| D[Result 1]
    C -->|Two| E[Result 2]
```

### 12.2 Sequence Diagram
```mermaid
sequenceDiagram
    autonumber
    Alice->>John: Hello John, how are you?
    loop Healthcheck
        John->>John: Fight against hypochondria
    end
    Note right of John: Rational thoughts <br/>prevail!
    John-->>Alice: Great!
    John->>Bob: How about you?
    Bob-->>John: Jolly good!
```

### 12.3 Class Diagram
```mermaid
classDiagram
    Animal <|-- Duck
    Animal <|-- Fish
    Animal <|-- Zebra
    Animal : +int age
    Animal : +String gender
    Animal: +isMammal()
    Animal: +mate()
    class Duck{
      +String beakColor
      +swim()
      +quack()
    }
    class Fish{
      -int sizeInFeet
      -canEat()
    }
```

### 12.4 State Diagram
```mermaid
stateDiagram-v2
    [*] --> Still
    Still --> [*]
    Still --> Moving
    Moving --> Still
    Moving --> Crash
    Crash --> [*]
```

### 12.5 Entity Relationship Diagram
```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    CUSTOMER }|..|{ DELIVERY-ADDRESS : uses
```

### 12.6 Gantt Chart
```mermaid
gantt
    title A Gantt Diagram
    dateFormat  YYYY-MM-DD
    section Section
    A task           :a1, 2026-01-01, 30d
    Another task     :after a1  , 20d
    section Another
    Task in sec      :2026-01-12  , 12d
    another task     : 24d
```

### 12.7 Pie Chart
```mermaid
pie title Pets adopted by volunteers
    "Dogs" : 386
    "Cats" : 85
    "Rats" : 15
```

### 12.8 Requirement Diagram
```mermaid
requirementDiagram
    requirement test_req {
    id: 1
    text: the test text.
    risk: high
    verifymethod: test
    }
    element test_entity {
    type: simulation
    }
    test_entity - satisfies -> test_req
```

### 12.9 Git Graph
```mermaid
gitGraph
    commit
    commit
    branch develop
    checkout develop
    commit
    commit
    checkout main
    merge develop
    commit
    commit
```

### 12.10 Mindmap
```mermaid
mindmap
  root((mindmap))
    Origins
      Long history
      ::icon(fa fa-book)
      Popularisation
        British popular psychology author Tony Buzan
    Research
      On effectiveness<br/>and features
      On Automatic creation
        Uses
            Creative techniques
            Strategic planning
            Argument mapping
    Tools
      Pen and paper
      Mermaid
```

---

## 13. HTML Raw Elements

Sometimes you need raw HTML in markdown.
<kbd>Ctrl</kbd> + <kbd>C</kbd>
<br>
<mark>Highlighted using HTML mark tag</mark>
<br>
<span style="color: red; border: 1px solid red; padding: 2px;">Inline styled span</span>

---

## 14. Edge Cases

### Escaped Characters
\*Not italic\*
\[Not a link\](/foo)

### Extremely Long Code Lines
```javascript
const veryLongArray = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, "this should scroll horizontally perfectly without breaking the layout of the entire webview container."];
```

### Empty Blocks
```mermaid
```
```javascript
```

### Horizontal Rules (Different syntaxes)

---
***
___

*End of Document*
