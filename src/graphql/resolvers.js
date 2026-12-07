const db = require('../store');
const asFilm = (f) => ({ ...f, reviews: async () => (await db.reviews(f.id)).map(asReview) });
const asReview = (r) => ({ ...r, film: async () => (r.filmId == null ? null : asFilm(await db.film(r.filmId))) });
module.exports = {
  films: async () => (await db.films()).map(asFilm),
  film: async ({ id }) => asFilm(await db.film(id)),
  reviews: async ({ filmId }) => (await db.reviews(filmId)).map(asReview),
  review: async ({ id }) => asReview(await db.review(id)),
  addFilm: async (args) => asFilm(await db.addFilm(args)),
  addReview: async ({ input }) => asReview(await db.addReview({ ...input })),
  updateReview: async ({ id, input }) => asReview(await db.updateReview(id, { ...input })),
  deleteReview: async ({ id }) => asReview(await db.deleteReview(id)),
};
