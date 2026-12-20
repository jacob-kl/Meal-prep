// Only group dishes that look alike. Slot IDs can refer to different foods each week.
const photoAliases = new Map([
  ['cheddar & pork bites', 'pork breakfast bites & cheese'],
  ['pecan yogurt cream', 'vanilla-pecan yogurt'],
  ['creamy oikos with pecans', 'vanilla-pecan yogurt'],
  ['creamed cottage & almond crunch', 'cottage cheese & almond plate'],
]);

function photoKey(name) {
  const key = name.trim().toLowerCase().replace(/\s+/g, ' ');
  return photoAliases.get(key) || key;
}

// Index all recipes first so week order doesn't affect missing-photo lookups.
function reuseRecipePhotos(weeks) {
  const recipes = weeks.flatMap(w => [
    ...(w.dinners || []),
    ...(w.dinners || []).flatMap(d => d.desserts || []),
    ...(w.weekendMeals || []),
    ...(w.laineChoices || []).flatMap(group => group.options),
    w.jakeLunch, ...(w.jakePlannedExtras || []), ...(w.extras || []),
  ]).filter(meal => typeof meal?.name === 'string' && meal.name.trim());
  const photos = new Map();
  for (const meal of recipes) {
    if (meal.photo?.src) photos.set(photoKey(meal.name), meal.photo);
  }
  for (const meal of recipes) {
    if (meal.photo) continue;
    const photo = photos.get(photoKey(meal.name));
    if (photo) meal.photo = {...photo, alt: 'Serving suggestion for ' + meal.name};
  }
  return weeks;
}
