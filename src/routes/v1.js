const resources = require('./resources');
const headers = {
  Sunset: 'Wed, 30 Jun 2027 23:59:59 GMT',
  Link: '</v2>; rel="successor-version"',
};
async function handle(...args) {
  const { status = 200, data } = await resources(...args);
  return { status, body: data };
}
module.exports = { headers, handle, error: (message) => ({ message }) };
