const resources = require('./resources');
// BREAKING CHANGE: envelope {data, meta} dan field review diganti/disarangkan.
const review = (r) => ({
  id: r.id,
  film: { id: r.filmId, title: r.judulFilm },
  reviewer: { name: r.namaReviewer },
  score: { value: r.rating, max: 5 },
  comment: r.komentar,
});
const film = (f) => ({
  id: f.id, title: f.judul, year: f.tahun, genre: f.genre,
  ...(f.reviews && { reviews: f.reviews.map(review) }),
});
async function handle(...args) {
  const { status = 200, type, data } = await resources(...args);
  const map = type === 'film' ? film : review;
  const list = Array.isArray(data);
  return { status, body: { data: list ? data.map(map) : map(data), meta: { version: '2', ...(list && { total: data.length }) } } };
}
module.exports = { headers: {}, handle, error: (message, code) => ({ error: { code, message }, meta: { version: '2' } }) };
