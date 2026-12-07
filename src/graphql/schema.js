const { buildSchema } = require('graphql');
module.exports = buildSchema(`
  type Film { id: ID!, judul: String!, tahun: Int, genre: String, reviews: [Review!]! }
  type Review { id: ID!, judulFilm: String!, namaReviewer: String!, rating: Float!, komentar: String!, film: Film }
  input ReviewInput { filmId: ID!, namaReviewer: String!, rating: Float!, komentar: String! }
  type Query {
    films: [Film!]!
    film(id: ID!): Film
    reviews(filmId: ID): [Review!]!
    review(id: ID!): Review
  }
  type Mutation {
    addFilm(judul: String!, tahun: Int, genre: String): Film!
    addReview(input: ReviewInput!): Review!
    updateReview(id: ID!, input: ReviewInput!): Review!
    deleteReview(id: ID!): Review!
  }
`);
