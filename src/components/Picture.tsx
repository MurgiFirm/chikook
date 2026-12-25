import React, { useState } from 'react';
import { CookingPot } from 'lucide-react';
import type { Recipe } from '../data/recipes';
import { useT } from '../i18n';

/** The recipe video's own thumbnail, loaded from YouTube. A plain block when there is none, or offline. */
const Picture: React.FC<{ recipe: Recipe; large?: boolean }> = ({ recipe, large }) => {
  const { t, recipeName } = useT();
  const sizes = large ? ['maxresdefault', 'hqdefault'] : ['mqdefault'];
  const [attempt, setAttempt] = useState(0);
  // The same dish on the next page: the picture moves there.
  const style = { viewTransitionName: `dish-${CSS.escape(recipe.id)}` };
  const next = () => setAttempt((n) => n + 1);

  if (!recipe.video || attempt >= sizes.length) {
    return (
      <span className="picture none" style={style}>
        <CookingPot aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="picture" style={style}>
      <img
        src={`https://i.ytimg.com/vi/${recipe.video.youtubeId}/${sizes[attempt]}.jpg`}
        alt={large ? t('pictureOf', { name: recipeName(recipe) }) : ''}
        loading={large ? 'eager' : 'lazy'}
        // YouTube answers with a tiny grey picture when it doesn't have the size.
        onLoad={(e) => e.currentTarget.naturalWidth <= 120 && next()}
        onError={next}
      />
    </span>
  );
};

export default Picture;
