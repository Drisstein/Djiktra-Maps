# 🎨 Design System Documentation

## 🌟 Vue d'Ensemble

Djikstra Maps utilise un système de design moderne et scalable basé sur des **Design Tokens** et des **Composants Réutilisables**, inspiré des meilleures pratiques de Google, Apple, et Figma.

## 🎯 Principes de Design

### 1. **Cohérence Visuelle**

- Palette de couleurs unifiée
- Espacement standardisé (8px grid)
- Typography scale défini
- Ombres hiérarchiques

### 2. **Accessibilité**

- Contraste WCAG AAA
- Focus states visibles
- Support des modes de contraste élevé
- Navigation au clavier

### 3. **Performance**

- CSS-in-JS et Tailwind optimisés
- Animations GPU-accelerated
- Bundle size minimisé
- Lazy loading des ressources

### 4. **Responsive Design**

- Mobile-first approach
- Breakpoints clairs
- Layouts flexibles
- Touch-friendly interactions

## 🎨 Couleurs

### Palette Principale

```
Success:  #10b981 (Vert - Actions positives)
Warning:  #f59e0b (Ambre - Alertes)
Danger:   #ef4444 (Rouge - Erreurs)
Info:     #3b82f6 (Bleu - Informations)
Primary:  #1f2937 (Gris - Texte principal)
```

### Surfaces

```
Background:           #ffffff (Mode clair)
Background Secondary: #f9fafb
Background Tertiary:  #f3f4f6
Border:              #e5e7eb
```

### Dark Mode

```
Background:           #111827
Background Secondary: #1f2937
Background Tertiary:  #374151
Border:              #374151
Text:                #f3f4f6
```

## 📏 Espacement (8px Grid)

```
xs: 4px    (0.25rem)
sm: 8px    (0.5rem)
md: 16px   (1rem)
lg: 24px   (1.5rem)
xl: 32px   (2rem)
2xl: 48px  (3rem)
```

## 🔤 Typography

```
h1: 40px (2.5rem) - 600 weight
h2: 32px (2rem)   - 600 weight
h3: 24px (1.5rem) - 600 weight
h4: 20px (1.25rem)- 600 weight
p:  16px (1rem)   - 400 weight
```

## 🔘 Composants

### Button

```jsx
// Variantes
<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="ghost">Ghost</Button>

// Tailles
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>

// États
<Button disabled>Disabled</Button>
<Button fullWidth>Full Width</Button>
```

### Card

```jsx
// Standard
<Card>Content</Card>

// Elevated (Shadow)
<Card elevated>Content</Card>

// Interactive (Hover effect)
<Card interactive>Content</Card>
```

### Form Elements

```jsx
<Input label="Email" type="email" icon={MailIcon} />
<Select label="Région" options={regions} />
<Badge variant="success">Active</Badge>
<Alert variant="warning">Warning message</Alert>
```

## 🎬 Animations

### Keyframes Disponibles

```css
slideInDown  - Glisse depuis le haut
slideInUp    - Glisse depuis le bas
fadeIn       - Fondu
pulse        - Clignotement doux
shimmer      - Scintillement (loading)
```

### Durées

```
fast: 150ms
base: 200ms (défaut)
slow: 300ms
```

### Utilisation

```jsx
<div className="animate-slide-in-down">
  Contenu
</div>
```

## 🎨 Gradients

### Gradient Primary (Vert → Bleu)

```css
background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
```

### Gradient Warm (Ambre → Rouge)

```css
background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
```

### Gradient Text

```css
.gradient-text {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

## ✨ Effets Spéciaux

### Glass Morphism

```css
.glass-effect {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

### Ombres

```
sm: 0 1px 2px rgba(0,0,0,0.05)
md: 0 4px 6px rgba(0,0,0,0.1)
lg: 0 10px 15px rgba(0,0,0,0.1)
xl: 0 20px 25px rgba(0,0,0,0.1)
```

## 🔨 Customization

### Override une couleur

```css
:root {
  --color-primary: #your-color;
}

html.dark {
  --color-primary: #dark-mode-color;
}
```

### Ajouter un composant

```jsx
// src/components/index.jsx
export const MyComponent = ({ children, ...props }) => {
  return (
    <div className="card">
      {children}
    </div>
  );
};
```

## 📱 Breakpoints

```
Mobile:   max-width: 640px
Tablet:   640px - 1024px
Desktop:  min-width: 1024px
```

## 🚀 Best Practices

1. **Utiliser les Design Tokens** plutôt que des valeurs hardcodées
2. **Réutiliser les Composants** plutôt que créer de nouveaux styles
3. **Respecter le Spacing Grid** (multiples de 8px)
4. **Tester en Dark Mode** pour tous les éléments visuels
5. **Vérifier l'Accessibilité** (WCAG AA minimum)
6. **Optimiser les Performances** avec CSS-in-JS léger

## 🎓 Ressources

- CSS Variables: <https://developer.mozilla.org/en-US/docs/Web/CSS/-->*
- Design Tokens: <https://www.designtokens.org/>
- Responsive Design: <https://web.dev/responsive-web-design-basics/>
- Accessibility: <https://www.a11y-101.com/>

---

**Design System v1.0 | Djikstra Maps 2025**
