const fs = require('fs/promises');
const path = require('path');
const file = (n) => path.join(__dirname, '..', 'data', `${n}.json`);
const read = async (n) => JSON.parse((await fs.readFile(file(n), 'utf8')) || '[]');
const write = (n, d) => fs.writeFile(file(n), JSON.stringify(d, null, 2));
const nextId = (l) => Math.max(0, ...l.map((x) => Number(x.id) || 0)) + 1;
const fail = (status, message) => Object.assign(new Error(message), { status });
const same = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const text = (v) => typeof v === 'string' && v.trim() !== '';

// Relasi 1 film -> banyak review. Review lama (tanpa filmId) dicocokkan lewat judul.
function link(review, films) {
  const f = films.find((x) => review.filmId != null
    ? String(x.id) === String(review.filmId) : same(x.judul, review.judulFilm));
  return { ...review, filmId: f ? f.id : null };
}
async function films() { return read('films'); }
async function film(id) {
  const f = (await films()).find((x) => String(x.id) === String(id));
  if (!f) throw fail(404, 'Film tidak ditemukan');
  return f;
}
async function addFilm({ judul, tahun, genre } = {}) {
  if (!text(judul)) throw fail(400, 'judul wajib diisi');
  const list = await films();
  if (list.some((x) => same(x.judul, judul))) throw fail(409, 'Film sudah ada');
  const item = { id: nextId(list), judul, tahun: tahun ?? null, genre: genre ?? null };
  await write('films', [...list, item]);
  return item;
}
async function reviews(filmId) {
  const all = await films();
  const list = (await read('reviews')).map((r) => link(r, all));
  return filmId == null ? list : list.filter((r) => String(r.filmId) === String(filmId));
}
async function review(id) {
  const r = (await reviews()).find((x) => String(x.id) === String(id));
  if (!r) throw fail(404, 'Review tidak ditemukan');
  return r;
}
async function build(body = {}) {
  const { filmId, namaReviewer, rating, komentar } = body;
  let { judulFilm } = body;
  const all = await films();
  let f;
  if (filmId != null) { f = await film(filmId); judulFilm = f.judul; }
  else f = all.find((x) => same(x.judul, judulFilm));
  if (!text(judulFilm) || !text(namaReviewer) || !text(komentar))
    throw fail(400, 'judulFilm/filmId, namaReviewer, dan komentar wajib diisi');
  if (typeof rating !== 'number' || rating < 0 || rating > 5)
    throw fail(400, 'rating harus angka 0-5');
  return { filmId: f ? f.id : null, judulFilm, namaReviewer, rating, komentar };
}
async function addReview(body) {
  const data = await build(body);
  const list = await read('reviews');
  const item = { id: nextId(list), ...data };
  await write('reviews', [...list, item]);
  return item;
}
async function updateReview(id, body) {
  const old = await review(id);
  const data = await build(body);
  const list = await read('reviews');
  const item = { ...list.find((x) => String(x.id) === String(old.id)), ...data };
  await write('reviews', list.map((x) => (String(x.id) === String(old.id) ? item : x)));
  return item;
}
async function deleteReview(id) {
  const old = await review(id);
  await write('reviews', (await read('reviews')).filter((x) => String(x.id) !== String(old.id)));
  return old;
}
module.exports = { films, film, addFilm, reviews, review, addReview, updateReview, deleteReview, fail };
