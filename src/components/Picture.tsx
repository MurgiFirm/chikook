import React, { useState } from 'react';
import { CookingPot } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useT } from '../i18n';

/** One of YouTube's own pictures of the recipe video, loaded from there. A plain block when there is none, or offline. */
const Picture: React.FC<{ recipe: Recipe; large?: boolean }> = ({ recipe, large }) => {
  const { t, recipeName } = useT();
  const { file, at, zoom } = recipe.picture ?? {};
  const files = [file, 'maxresdefault', 'hqdefault'].filter((f, i, all) => f && all.indexOf(f) === i);
  const [attempt, setAttempt] = useState(0);
  // The same dish on the next page: the picture moves there.
  const style = { viewTransitionName: `dish-${CSS.escape(recipe.id)}` };
  const next = () => setAttempt((n) => n + 1);

  if (!recipe.video || attempt >= files.length) {
    return (
      <span className="picture none" style={style}>
        <CookingPot aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="picture" style={style}>
      <img
        src={`https://i.ytimg.com/vi/${recipe.video.youtubeId}/${files[attempt]}.jpg`}
        alt={large ? t('pictureOf', { name: recipeName(recipe) }) : ''}
        style={attempt === 0 && file ? { objectPosition: at, transformOrigin: at, scale: zoom } : undefined}
        loading={large ? 'eager' : 'lazy'}
        // YouTube answers with a tiny grey picture when it doesn't have the size.
        onLoad={(e) => e.currentTarget.naturalWidth <= 120 && next()}
        onError={next}
      />
    </span>
  );
};

export default Picture;
