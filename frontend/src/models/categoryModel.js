const categories = Object.freeze([
  { slug: 'direito', nome: 'Direito' },
  { slug: 'educacao', nome: 'Educação' },
  { slug: 'saude', nome: 'Saúde' },
  { slug: 'administracao', nome: 'Administração' },
  { slug: 'tecnologia', nome: 'Tecnologia' },
  { slug: 'literatura', nome: 'Literatura' },
  { slug: 'ciencias', nome: 'Ciências' },
  { slug: 'historia', nome: 'História' },
]);

const categoryModel = {
  list() { return categories; },
  findBySlug(slug) { return categories.find((category) => category.slug === slug) || null; },
};

export default categoryModel;
