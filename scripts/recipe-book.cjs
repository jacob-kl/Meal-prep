// Saved batches live outside the weekly menus. Their ingredient weights describe
// the full batch and the card shows nutrition for a single equal portion.
const recipes = require('../data/recipe-book.json');
const foods = require('../data/nutrition.json');
module.exports = recipes.map(recipe=>{
  const {yieldCount, ingredients} = recipe;
  if (!Number.isInteger(yieldCount) || yieldCount<1 || !ingredients.length) throw Error('Invalid yield for '+recipe.id);
  const macros = {cal:0,protein:0,fat:0,totalCarbs:0,fiber:0,netCarbs:true};
  let grams=0;
  for(const {nutritionKey,quantity,unit} of ingredients) {
    const food=foods[nutritionKey];
    if(!food || unit!=='g' || food.serving_unit!==unit || !(quantity>0) || !(food.serving_qty>0))
      throw Error('Check the weight and label for '+nutritionKey);
    grams+=quantity;
    const factor=quantity/food.serving_qty/yieldCount;
    for(const key of ['cal','protein','fat','fiber','totalCarbs']){
      const value=food[key==='totalCarbs'?'carbs':key];
      if(!Number.isFinite(value))throw Error('Missing '+key+' for '+nutritionKey);
      macros[key]+=value*factor;
    }
  }
  macros.carbs=macros.totalCarbs-macros.fiber;
  const portionGrams=grams/yieldCount;
  return {...recipe,portionGrams,macros,macrosNote:'Per portion · about '+Math.round(portionGrams)+' g · makes '+yieldCount};
});
