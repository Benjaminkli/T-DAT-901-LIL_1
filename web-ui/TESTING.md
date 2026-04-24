# Tests Unitaires

Ce projet utilise **Jest** et **React Testing Library** pour les tests unitaires.

## 📦 Dépendances installées

- `jest` - Framework de test
- `@types/jest` - Types TypeScript pour Jest
- `ts-jest` - Support TypeScript pour Jest
- `@testing-library/react` - Utilitaires de test pour React
- `@testing-library/jest-dom` - Matchers Jest personnalisés pour le DOM
- `@testing-library/user-event` - Simulation d'événements utilisateur
- `jest-environment-jsdom` - Environnement DOM pour Jest
- `identity-obj-proxy` - Mock pour les imports CSS
- `ts-node` - Exécution TypeScript pour la config Jest

## 🚀 Scripts disponibles

```bash
# Lancer tous les tests
npm test

# Lancer les tests en mode watch (re-exécution automatique)
npm run test:watch

# Générer un rapport de couverture
npm run test:coverage
```

## 📁 Structure des tests

Les tests sont organisés dans `/src/__test__/` :

```
src/
  __test__/
    ui/                          # Tests des composants UI
      alert-banner.test.tsx
      animated-number.test.tsx
      article-card.test.tsx
      mode-toggle.test.tsx
      stats-card.test.tsx
    utils.test.ts                # Tests des utilitaires
    setup.ts                     # Configuration globale des tests
    jest.d.ts                    # Déclarations de types
```

## 🧪 Composants testés

### ✅ StatsCard

- ✓ Affichage du titre et du compteur
- ✓ Affichage des pourcentages (positifs/négatifs/zéro)
- ✓ Icônes de tendance (TrendingUp/TrendingDown)
- ✓ Description optionnelle
- ✓ Formatage des nombres
- ✓ Cas limites (grands nombres, zéros, etc.)

### ✅ AnimatedNumber

- ✓ Affichage de la valeur
- ✓ Formatage des décimales
- ✓ Préfixes et suffixes
- ✓ Classes CSS personnalisées
- ✓ Gestion des nombres négatifs et grands nombres

### ✅ AlertBanner

- ✓ Affichage des alertes
- ✓ Types d'alertes (bullish, bearish, etc.)
- ✓ Affichage des cryptos
- ✓ Affichage du sentiment et du risque
- ✓ Formatage de la date

### ✅ ArticleCard

- ✓ Affichage du titre, résumé, source
- ✓ Affichage de l'image
- ✓ Tags (avec limite à 5)
- ✓ Lien externe
- ✓ Section analyse (sentiment, risque)
- ✓ Bouton "View Analysis"
- ✓ Couleurs selon sentiment/risque

### ✅ ModeToggle

- ✓ Bouton de toggle
- ✓ Icônes soleil/lune
- ✓ Menu dropdown (Light/Dark/System)
- ✓ Changement de thème

### ✅ Utils

- ✓ Fonction `cn()` pour merger les classes Tailwind

## 📝 Écrire un nouveau test

### Exemple basique

```typescript
import { render, screen } from '@testing-library/react';
import { MonComposant } from '@/components/mon-composant';

describe('MonComposant', () => {
  it('should render correctly', () => {
    render(<MonComposant titre="Test" />);

    expect(screen.getByText('Test')).toBeInTheDocument();
  });
});
```

### Tester les interactions utilisateur

```typescript
import { fireEvent } from '@testing-library/react';

it('should call onClick when button clicked', () => {
  const handleClick = jest.fn();
  render(<Button onClick={handleClick}>Click me</Button>);

  const button = screen.getByText('Click me');
  fireEvent.click(button);

  expect(handleClick).toHaveBeenCalledTimes(1);
});
```

### Mocker un module

```typescript
jest.mock('react-countup', () => {
  return function CountUp({ end }: { end: number }) {
    return <span>{end}</span>;
  };
});
```

## 🎯 Bonnes pratiques

1. **Un test = une responsabilité** : Chaque test doit vérifier une seule chose
2. **Noms descriptifs** : Utilisez `should` + comportement attendu
3. **Arrange-Act-Assert** : Préparez, exécutez, vérifiez
4. **Isolez les tests** : Utilisez `beforeEach` pour nettoyer entre les tests
5. **Évitez les détails d'implémentation** : Testez le comportement, pas l'implémentation

## 📊 Couverture de code

Pour voir le rapport de couverture :

```bash
npm run test:coverage
```

Le rapport sera généré dans `/coverage/lcov-report/index.html`

## 🐛 Débogage

### Voir le DOM rendu

```typescript
import { render, screen } from '@testing-library/react';

it('debug test', () => {
  const { debug } = render(<MonComposant />);
  debug(); // Affiche le HTML dans la console
});
```

### Utiliser screen.logTestingPlaygroundURL()

```typescript
render(<MonComposant />);
screen.logTestingPlaygroundURL(); // Génère un lien vers testing playground
```

## ⚙️ Configuration

La configuration Jest est dans `jest.config.ts` :

- **preset**: `ts-jest` pour le support TypeScript
- **testEnvironment**: `jsdom` pour simuler le DOM
- **moduleNameMapper**: Résolution des alias `@/*` et mock des CSS
- **setupFilesAfterEnv**: Configuration globale dans `setup.ts`
- **transform**: Compilation TypeScript avec support JSX

## 🔧 Dépannage

### Erreur "Cannot find module '@/...'"

Vérifiez que `tsconfig.test.json` existe et que `jest.config.ts` utilise ce fichier.

### Erreur "toBeInTheDocument is not a function"

Vérifiez que `@testing-library/jest-dom` est importé dans `setup.ts`.

### Erreur avec les animations/motions

Mockez `framer-motion` :

```typescript
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));
```

## 📚 Ressources

- [Jest Documentation](https://jestjs.io/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Library Cheatsheet](https://testing-library.com/docs/react-testing-library/cheatsheet)
- [Common Testing Mistakes](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
