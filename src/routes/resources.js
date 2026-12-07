// Logika REST bersama; bentuk response ditentukan tiap versi.
const db = require('../store');
module.exports = async function resources(method, [name, id, extra], body, query) {
  if (extra) throw db.fail(404, 'Endpoint tidak ditemukan');
  if (name === 'films') {
    if (method === 'GET' && !id) return { type: 'film', data: await db.films() };
    if (method === 'GET') return { type: 'film', data: { ...(await db.film(id)), reviews: await db.reviews(id) } };
    if (method === 'POST' && !id) return { status: 201, type: 'film', data: await db.addFilm(body) };
  }
  if (name === 'reviews') {
    if (method === 'GET' && id) return { type: 'review', data: await db.review(id) };
    if (method === 'GET') {
      const q = (query.get('judulFilm') || '').toLowerCase();
      const list = await db.reviews(query.get('filmId'));
      return { type: 'review', data: list.filter((r) => String(r.judulFilm).toLowerCase().includes(q)) };
    }
    if (method === 'POST' && !id) return { status: 201, type: 'review', data: await db.addReview(body) };
    if (method === 'PUT' && id) return { type: 'review', data: await db.updateReview(id, body) };
    if (method === 'DELETE' && id) return { type: 'review', data: await db.deleteReview(id) };
  }
  throw db.fail(404, 'Endpoint tidak ditemukan');
};
