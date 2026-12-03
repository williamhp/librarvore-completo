import categoryModel from '../models/categoryModel.js';

export default function useCategoriesController() {
  return categoryModel.list();
}
