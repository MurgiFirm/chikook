import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { Recipe } from '../data/recipes';

/** Credit, times and ingredients above the steps. Shows only what the recipe says. */
const RecipeInfo: React.FC<{ recipe: Recipe }> = ({ recipe }) => {
  const { credit, ingredients, servings, prepTime, soakTime, nameBn } = recipe;
  const facts = [
    servings && `Serves ${servings}`,
    prepTime && `Prep ${prepTime}`,
    soakTime && `Soak ${soakTime}`,
  ].filter(Boolean);
  if (!credit && !ingredients?.length && !facts.length && !nameBn) return null;

  return (
    <section className="recipe-info" aria-label="About this recipe">
      {nameBn && <p className="recipe-info-bn" lang="bn">{nameBn}</p>}
      {facts.length > 0 && <p>{facts.join(' · ')}</p>}
      {!!ingredients?.length && (
        <details>
          <summary>Ingredients ({ingredients.length})</summary>
          <ul>
            {ingredients.map((i) => (
              <li key={i.name}>
                {i.amount && <strong>{i.amount} </strong>}
                {i.name}
                {i.nameBn && <span lang="bn"> · {i.nameBn}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
      {credit && (
        <div className="recipe-credit">
          <p>Recipe by {credit.name}</p>
          {credit.links.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
              {link.label} <ExternalLink aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </section>
  );
};

export default RecipeInfo;
