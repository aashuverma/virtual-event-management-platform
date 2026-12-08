const store = {
  users: [],
  events: [],
};

store.reset = () => {
  store.users.length = 0;
  store.events.length = 0;
};

module.exports = store;
