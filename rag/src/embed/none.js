'use strict';
module.exports.create = () => ({
  info: () => ({ provider: 'none', model: null, dims: 0 }),
  ready: async () => true,
  embedQuery: async () => null,
  embedPassages: async texts => texts.map(() => null)
});
